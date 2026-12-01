<?php
/**
 * Plugin Name: Clacton Essex – Wholesale accounts
 * Description: Wholesale applications, approvals, customer login and bulk discounts for the Next.js storefront.
 * Version:     1.0.0
 *
 * Install: copy this file to wp-content/mu-plugins/ and add to wp-config.php:
 *   define( 'HEADLESS_FRONTEND_URL', 'https://www.your-storefront.co.uk' );
 *   define( 'CES_WHOLESALE_SECRET', 'same value as WHOLESALE_API_SECRET in the Next.js .env (32+ characters)' );
 *
 * Staff use:
 *   WooCommerce > Wholesale applications   review, approve, reject or remove access
 *   WooCommerce > Wholesale discounts      quantities, percentages and the notification email
 *   Products > edit a product > General    "Bulk discount available"
 *
 * Every REST route here is called by the storefront's server, never by the browser, and needs the secret above.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const CES_WS_ROLE      = 'wholesale_customer';
const CES_WS_TYPE      = 'ces_ws_application';
const CES_WS_CAP       = 'manage_woocommerce';
const CES_WS_BULK      = '_ces_bulk';
const CES_WS_STATUSES  = array(
	'ces_pending'  => 'Pending',
	'ces_approved' => 'Approved',
	'ces_rejected' => 'Rejected',
	'ces_removed'  => 'Access removed',
);
const CES_WS_MIN_PASSWORD = 10;

/** Application fields: key => array( label, maximum length, required ). */
function ces_ws_fields() {
	return array(
		'business'          => array( 'Business name', 120, true ),
		'address1'          => array( 'Business address', 120, true ),
		'address2'          => array( 'Address line 2', 120, false ),
		'city'              => array( 'Town or city', 60, true ),
		'postcode'          => array( 'Postcode', 10, true ),
		'vat'               => array( 'VAT number', 20, false ),
		'name'              => array( 'Contact name', 100, true ),
		'position'          => array( 'Job title', 80, false ),
		'email'             => array( 'Email', 100, true ),
		'phone'             => array( 'Mobile', 25, true ),
		'delivery_address1' => array( 'Delivery address', 120, false ),
		'delivery_address2' => array( 'Delivery address line 2', 120, false ),
		'delivery_city'     => array( 'Delivery town or city', 60, false ),
		'delivery_postcode' => array( 'Delivery postcode', 10, false ),
	);
}

/* ---------------------------------------------------------------------------
 * Role, application type and statuses
 * ------------------------------------------------------------------------- */
add_action(
	'init',
	function () {
		if ( ! get_role( CES_WS_ROLE ) ) {
			add_role( CES_WS_ROLE, 'Wholesale customer', array( 'read' => true ) );
		}

		$caps = array_fill_keys(
			array( 'edit_post', 'read_post', 'delete_post', 'edit_posts', 'edit_others_posts', 'publish_posts', 'read_private_posts', 'delete_posts' ),
			CES_WS_CAP
		);
		register_post_type(
			CES_WS_TYPE,
			array(
				'labels'              => array(
					'name'               => 'Wholesale applications',
					'singular_name'      => 'Wholesale application',
					'edit_item'          => 'Wholesale application',
					'search_items'       => 'Search applications',
					'not_found'          => 'No applications yet.',
					'not_found_in_trash' => 'No applications in the bin.',
				),
				'public'              => false,
				'publicly_queryable'  => false,
				'exclude_from_search' => true,
				'show_ui'             => true,
				'show_in_menu'        => 'woocommerce',
				'show_in_rest'        => false,
				'can_export'          => false,
				'rewrite'             => false,
				'query_var'           => false,
				'supports'            => false,
				'capabilities'        => $caps + array( 'create_posts' => 'do_not_allow' ),
				'map_meta_cap'        => false,
			)
		);

		foreach ( CES_WS_STATUSES as $status => $label ) {
			register_post_status(
				$status,
				array(
					'label'                     => $label,
					'public'                    => false,
					'internal'                  => false,
					'protected'                 => true,
					'exclude_from_search'       => true,
					'show_in_admin_all_list'    => true,
					'show_in_admin_status_list' => true,
					// translators: %s is the number of applications.
					'label_count'               => _n_noop( "$label <span class=\"count\">(%s)</span>", "$label <span class=\"count\">(%s)</span>" ),
				)
			);
		}
	}
);

/* ---------------------------------------------------------------------------
 * Helpers
 * ------------------------------------------------------------------------- */
function ces_ws_is_staff( WP_User $user ) {
	return user_can( $user, 'edit_posts' ) || user_can( $user, CES_WS_CAP ) || user_can( $user, 'manage_options' );
}

/** Approved means: holds the wholesale role and isn't a staff account. Checked on every request. */
function ces_ws_is_approved( $user ) {
	return $user instanceof WP_User && $user->exists() && in_array( CES_WS_ROLE, (array) $user->roles, true ) && ! ces_ws_is_staff( $user );
}

function ces_ws_settings() {
	$saved = get_option( 'ces_ws_settings' );
	return wp_parse_args(
		is_array( $saved ) ? $saved : array(),
		array(
			// Placeholder rates. Confirm these with the shop before launch.
			'tiers' => array(
				array( 'min' => 6, 'off' => 5 ),
				array( 'min' => 12, 'off' => 8 ),
				array( 'min' => 24, 'off' => 12 ),
			),
			'email' => get_option( 'admin_email' ),
		)
	);
}

function ces_ws_pricing() {
	$ids = get_posts(
		array(
			'post_type'      => 'product',
			'post_status'    => 'publish',
			'posts_per_page' => -1,
			'fields'         => 'ids',
			'no_found_rows'  => true,
			'meta_key'       => CES_WS_BULK, // phpcs:ignore WordPress.DB.SlowDBQuery
			'meta_value'     => 'yes',       // phpcs:ignore WordPress.DB.SlowDBQuery
		)
	);
	return array(
		'tiers'      => array_values( ces_ws_settings()['tiers'] ),
		'productIds' => array_map( 'intval', $ids ),
	);
}

/** Simple fixed-window limiter. Returns true when the limit has been reached. */
function ces_ws_limited( $bucket, $id, $max, $seconds ) {
	if ( '' === (string) $id ) {
		return false;
	}
	$key  = 'ces_ws_' . md5( $bucket . '|' . strtolower( (string) $id ) );
	$now  = time();
	$hits = get_transient( $key );
	if ( ! is_array( $hits ) || $hits['until'] <= $now ) {
		$hits = array( 'count' => 0, 'until' => $now + $seconds );
	}
	if ( $hits['count'] >= $max ) {
		return true;
	}
	++$hits['count'];
	set_transient( $key, $hits, max( 1, $hits['until'] - $now ) );
	return false;
}

function ces_ws_error( $code, $message, $status ) {
	return new WP_Error( $code, $message, array( 'status' => $status ) );
}

function ces_ws_storefront( $path ) {
	$base = defined( 'HEADLESS_FRONTEND_URL' ) ? HEADLESS_FRONTEND_URL : home_url();
	return untrailingslashit( $base ) . $path;
}

/**
 * Emails never repeat anything typed into the form, so the form can't be used to send
 * someone else's words from the shop's address.
 */
function ces_ws_mail( $to, $subject, array $paragraphs ) {
	$shop = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
	return wp_mail( $to, "[$shop] $subject", implode( "\n\n", $paragraphs ) . "\n\n" . $shop, array( 'Reply-To: ' . ces_ws_settings()['email'] ) );
}

/** The key sits after the # so it never reaches server logs or other websites. */
function ces_ws_password_link( WP_User $user ) {
	$key = get_password_reset_key( $user );
	if ( is_wp_error( $key ) ) {
		return $key;
	}
	return ces_ws_storefront( '/wholesale/set-password#key=' . rawurlencode( $key ) . '&login=' . rawurlencode( $user->user_login ) );
}

/* ---------------------------------------------------------------------------
 * REST API for the storefront's server
 * ------------------------------------------------------------------------- */
function ces_ws_allow( WP_REST_Request $request ) {
	$secret = defined( 'CES_WHOLESALE_SECRET' ) ? (string) CES_WHOLESALE_SECRET : '';
	if ( strlen( $secret ) < 32 ) {
		return ces_ws_error( 'not_configured', 'Wholesale accounts are not set up.', 503 );
	}
	if ( ! hash_equals( $secret, (string) $request->get_header( 'x-ces-key' ) ) ) {
		return ces_ws_error( 'forbidden', 'Not allowed.', 401 );
	}
	return true;
}

add_action(
	'rest_api_init',
	function () {
		foreach ( array( 'apply', 'login', 'session', 'logout', 'forgot', 'set-password' ) as $route ) {
			register_rest_route(
				'ces-wholesale/v1',
				'/' . $route,
				array(
					'methods'             => 'POST',
					'callback'            => 'ces_ws_rest_' . str_replace( '-', '_', $route ),
					'permission_callback' => 'ces_ws_allow',
					'show_in_index'       => false,
				)
			);
		}
	}
);

function ces_ws_text( WP_REST_Request $request, $key, $max = 200 ) {
	$value = $request->get_param( $key );
	return is_string( $value ) ? mb_substr( trim( $value ), 0, $max ) : '';
}

function ces_ws_rest_apply( WP_REST_Request $request ) {
	$data = array();
	foreach ( ces_ws_fields() as $key => list( , $max, $required ) ) {
		$data[ $key ] = mb_substr( sanitize_text_field( ces_ws_text( $request, $key, 500 ) ), 0, $max );
		if ( $required && '' === $data[ $key ] ) {
			return ces_ws_error( 'invalid', 'Please complete all the required fields.', 422 );
		}
	}
	$email = sanitize_email( $data['email'] );
	if ( ! $email || strtolower( $email ) !== strtolower( $data['email'] ) ) {
		return ces_ws_error( 'invalid', 'Please enter a valid email address.', 422 );
	}
	if ( true !== $request->get_param( 'declaration' ) ) {
		return ces_ws_error( 'invalid', 'Please confirm the declaration.', 422 );
	}
	$data['email'] = strtolower( $email );

	$ip = ces_ws_text( $request, 'ip', 45 );
	if ( ces_ws_limited( 'apply-ip', $ip, 5, HOUR_IN_SECONDS ) || ces_ws_limited( 'apply-email', $data['email'], 3, DAY_IN_SECONDS ) ) {
		return ces_ws_error( 'rate_limited', 'Too many applications. Please try again later.', 429 );
	}

	// The reply is always the same, so the form doesn't reveal who already has an account.
	$user = get_user_by( 'email', $data['email'] );
	if ( ces_ws_is_approved( $user ) ) {
		ces_ws_mail(
			$data['email'],
			'You already have a wholesale account',
			array(
				'We received a wholesale application using this email address, but you already have a wholesale account.',
				'Log in here: ' . ces_ws_storefront( '/wholesale/login' ),
				'If this wasn\'t you, you can ignore this email.',
			)
		);
		return array( 'ok' => true );
	}
	$waiting = get_posts(
		array(
			'post_type'      => CES_WS_TYPE,
			'post_status'    => 'ces_pending',
			'posts_per_page' => 1,
			'fields'         => 'ids',
			'meta_key'       => '_ces_ws_email', // phpcs:ignore WordPress.DB.SlowDBQuery
			'meta_value'     => $data['email'],  // phpcs:ignore WordPress.DB.SlowDBQuery
		)
	);
	if ( $waiting ) {
		return array( 'ok' => true );
	}

	$meta = array();
	foreach ( $data as $key => $value ) {
		if ( '' !== $value ) {
			$meta[ '_ces_ws_' . $key ] = $value;
		}
	}
	$meta['_ces_ws_declared_at'] = current_time( 'mysql', true );

	$id = wp_insert_post(
		wp_slash(
			array(
				'post_type'   => CES_WS_TYPE,
				'post_status' => 'ces_pending',
				'post_title'  => $data['business'],
				'meta_input'  => $meta,
			)
		),
		true
	);
	if ( is_wp_error( $id ) ) {
		return ces_ws_error( 'not_saved', 'The application could not be saved.', 500 );
	}

	ces_ws_mail(
		ces_ws_settings()['email'],
		'New wholesale application',
		array(
			'A new wholesale application is waiting for review.',
			'Log in to WordPress to see it: ' . admin_url( 'post.php?post=' . (int) $id . '&action=edit' ),
		)
	);
	ces_ws_mail(
		$data['email'],
		'We received your wholesale application',
		array(
			'Thank you for applying for a wholesale account. We will review your application and email you with our decision.',
			'If you didn\'t apply, please reply to let us know.',
		)
	);
	return array( 'ok' => true );
}

function ces_ws_rest_login( WP_REST_Request $request ) {
	$email    = strtolower( ces_ws_text( $request, 'email', 100 ) );
	$password = $request->get_param( 'password' );
	$ip       = ces_ws_text( $request, 'ip', 45 );
	$wrong    = ces_ws_error( 'wrong_details', 'The email or password is incorrect.', 401 );

	if (
		ces_ws_limited( 'login-ip', $ip, 30, 15 * MINUTE_IN_SECONDS )
		|| ces_ws_limited( 'login-pair', $ip ? "$email|$ip" : '', 10, 15 * MINUTE_IN_SECONDS )
		|| ces_ws_limited( 'login-email', $email, 50, 15 * MINUTE_IN_SECONDS )
	) {
		return ces_ws_error( 'rate_limited', 'Too many attempts. Please wait 15 minutes and try again.', 429 );
	}
	if ( ! is_email( $email ) || ! is_string( $password ) || '' === $password || strlen( $password ) > 200 ) {
		return $wrong;
	}

	// Goes through WordPress's normal checks, so security plugins still apply.
	$user = wp_authenticate( $email, $password );
	if ( is_wp_error( $user ) || ces_ws_is_staff( $user ) ) {
		return $wrong;
	}
	if ( ! ces_ws_is_approved( $user ) ) {
		return ces_ws_error( 'not_approved', 'This account doesn\'t have wholesale access.', 403 );
	}

	$mark = fn( $info ) => array( 'ces_ws' => true ) + $info;
	add_filter( 'attach_session_information', $mark );
	$token = WP_Session_Tokens::get_instance( $user->ID )->create( time() + 14 * DAY_IN_SECONDS );
	remove_filter( 'attach_session_information', $mark );

	return array( 'userId' => $user->ID, 'token' => $token, 'maxAge' => 14 * DAY_IN_SECONDS );
}

/** The signed-in user for a storefront session, or null. */
function ces_ws_session_user( WP_REST_Request $request ) {
	$user_id = absint( $request->get_param( 'userId' ) );
	$token   = ces_ws_text( $request, 'token', 100 );
	if ( ! $user_id || '' === $token ) {
		return null;
	}
	$session = WP_Session_Tokens::get_instance( $user_id )->get( $token );
	if ( ! is_array( $session ) || empty( $session['ces_ws'] ) ) {
		return null;
	}
	$user = get_userdata( $user_id );
	return $user ? $user : null;
}

function ces_ws_rest_session( WP_REST_Request $request ) {
	$user = ces_ws_session_user( $request );
	if ( ! ces_ws_is_approved( $user ) ) {
		return ces_ws_error( 'signed_out', 'Please log in.', 401 );
	}
	return array(
		'customer' => array(
			'id'      => $user->ID,
			'name'    => $user->first_name ? $user->first_name : $user->display_name,
			'company' => (string) get_user_meta( $user->ID, 'billing_company', true ),
		),
		'pricing'  => ces_ws_pricing(),
	);
}

function ces_ws_rest_logout( WP_REST_Request $request ) {
	$user = ces_ws_session_user( $request );
	if ( $user ) {
		WP_Session_Tokens::get_instance( $user->ID )->destroy( ces_ws_text( $request, 'token', 100 ) );
	}
	return array( 'ok' => true );
}

function ces_ws_rest_forgot( WP_REST_Request $request ) {
	$email = strtolower( ces_ws_text( $request, 'email', 100 ) );
	if ( ces_ws_limited( 'forgot-ip', ces_ws_text( $request, 'ip', 45 ), 10, HOUR_IN_SECONDS ) ) {
		return ces_ws_error( 'rate_limited', 'Too many attempts. Please try again later.', 429 );
	}
	$user = is_email( $email ) ? get_user_by( 'email', $email ) : false;
	if ( ces_ws_is_approved( $user ) && ! ces_ws_limited( 'forgot-email', $email, 3, HOUR_IN_SECONDS ) ) {
		$link = ces_ws_password_link( $user );
		if ( ! is_wp_error( $link ) ) {
			ces_ws_mail(
				$user->user_email,
				'Set a new password',
				array(
					'Use this link to set a new password for your wholesale account. It works for 24 hours:',
					$link,
					'If you didn\'t ask for this, you can ignore this email. Your password won\'t change.',
				)
			);
		}
	}
	return array( 'ok' => true );
}

function ces_ws_rest_set_password( WP_REST_Request $request ) {
	if ( ces_ws_limited( 'password-ip', ces_ws_text( $request, 'ip', 45 ), 20, HOUR_IN_SECONDS ) ) {
		return ces_ws_error( 'rate_limited', 'Too many attempts. Please try again later.', 429 );
	}
	$password = $request->get_param( 'password' );
	if ( ! is_string( $password ) || mb_strlen( $password ) < CES_WS_MIN_PASSWORD || strlen( $password ) > 200 ) {
		return ces_ws_error( 'weak_password', 'Use at least ' . CES_WS_MIN_PASSWORD . ' characters.', 422 );
	}
	$user = check_password_reset_key( ces_ws_text( $request, 'key', 100 ), ces_ws_text( $request, 'login', 100 ) );
	if ( is_wp_error( $user ) || ! ces_ws_is_approved( $user ) ) {
		return ces_ws_error( 'bad_link', 'This link has expired or has already been used.', 400 );
	}
	reset_password( $user, $password );
	update_user_meta( $user->ID, '_ces_ws_confirmed_email', strtolower( $user->user_email ) );
	return array( 'ok' => true );
}

/* Changing a password signs the customer out everywhere. */
add_action(
	'after_password_reset',
	function ( $user ) {
		if ( ces_ws_is_approved( $user ) ) {
			WP_Session_Tokens::get_instance( $user->ID )->destroy_all();
		}
	}
);
add_action(
	'profile_update',
	function ( $user_id, $old ) {
		$user = get_userdata( $user_id );
		if ( ces_ws_is_approved( $user ) && $old instanceof WP_User && $user->user_pass !== $old->user_pass ) {
			WP_Session_Tokens::get_instance( $user_id )->destroy_all();
		}
	},
	10,
	2
);

/* ---------------------------------------------------------------------------
 * Approve, reject and remove access
 * ------------------------------------------------------------------------- */
function ces_ws_meta( $post_id, $key ) {
	return (string) get_post_meta( $post_id, '_ces_ws_' . $key, true );
}

/** Which decisions are possible from each status. */
function ces_ws_decisions( $status ) {
	$all = array(
		'ces_pending'  => array( 'approve', 'reject' ),
		'ces_rejected' => array( 'approve' ),
		'ces_approved' => array( 'remove' ),
		'ces_removed'  => array( 'approve' ),
	);
	return $all[ $status ] ?? array();
}

/** Returns true, or a WP_Error with a message for staff. */
function ces_ws_decide( $post_id, $decision ) {
	$post = get_post( $post_id );
	if ( ! $post || CES_WS_TYPE !== $post->post_type || ! in_array( $decision, ces_ws_decisions( $post->post_status ), true ) ) {
		return new WP_Error( 'stale', 'This application has already been updated. Please check its status.' );
	}
	$email = ces_ws_meta( $post_id, 'email' );

	if ( 'approve' === $decision ) {
		$user = get_user_by( 'email', $email );
		if ( $user && ces_ws_is_staff( $user ) ) {
			return new WP_Error( 'staff', 'This email belongs to a staff account, so it can\'t be used for wholesale.' );
		}
		// Someone could have registered earlier with an email address that isn't theirs. Unless this
		// address was confirmed through our password link, the old password stops working and the
		// person who can read the inbox chooses a new one.
		$confirmed = $user && get_user_meta( $user->ID, '_ces_ws_confirmed_email', true ) === strtolower( $user->user_email );
		if ( ! $user ) {
			$user_id = ces_ws_create_user( $post_id, $email );
			if ( is_wp_error( $user_id ) ) {
				return $user_id;
			}
			$user = get_userdata( $user_id );
		} elseif ( ! $confirmed ) {
			wp_set_password( wp_generate_password( 40, true, true ), $user->ID );
			WP_Session_Tokens::get_instance( $user->ID )->destroy_all();
			$user = get_userdata( $user->ID );
		}
		$user->add_role( CES_WS_ROLE );
		update_post_meta( $post_id, '_ces_ws_user', $user->ID );

		$lines = array( 'Good news: your wholesale account has been approved.' );
		$link  = $confirmed ? '' : ces_ws_password_link( $user );
		if ( $link && ! is_wp_error( $link ) ) {
			$lines[] = 'Choose a password to start using your account. This link works for 24 hours:';
			$lines[] = $link;
			$lines[] = 'If the link has expired, you can get a new one here: ' . ces_ws_storefront( '/wholesale/forgot-password' );
		} else {
			$lines[] = 'Log in with your existing password: ' . ces_ws_storefront( '/wholesale/login' );
			$lines[] = 'If you don\'t know your password, set a new one here: ' . ces_ws_storefront( '/wholesale/forgot-password' );
		}
		$sent = ces_ws_mail( $email, 'Your wholesale account is approved', $lines );
		update_post_meta( $post_id, '_ces_ws_email_sent', $sent ? 'yes' : 'no' );
	} elseif ( 'remove' === $decision ) {
		$user = get_userdata( absint( ces_ws_meta( $post_id, 'user' ) ) );
		if ( $user && ! ces_ws_is_staff( $user ) ) {
			$user->remove_role( CES_WS_ROLE );
			WP_Session_Tokens::get_instance( $user->ID )->destroy_all();
		}
	} else {
		$sent = ces_ws_mail(
			$email,
			'Your wholesale application',
			array( 'Thank you for applying for a wholesale account. We\'re unable to approve your application at the moment. Please reply if you have any questions.' )
		);
		update_post_meta( $post_id, '_ces_ws_email_sent', $sent ? 'yes' : 'no' );
	}

	$next = array( 'approve' => 'ces_approved', 'reject' => 'ces_rejected', 'remove' => 'ces_removed' );
	wp_update_post( array( 'ID' => $post_id, 'post_status' => $next[ $decision ] ) );
	update_post_meta( $post_id, '_ces_ws_decided_by', get_current_user_id() );
	update_post_meta( $post_id, '_ces_ws_decided_at', current_time( 'mysql', true ) );
	return true;
}

function ces_ws_create_user( $post_id, $email ) {
	$parts = preg_split( '/\s+/', ces_ws_meta( $post_id, 'name' ), 2 );
	$first = $parts[0] ?? '';
	$last  = $parts[1] ?? '';
	$id    = wp_insert_user(
		wp_slash(
			array(
				'user_login'   => $email,
				'user_email'   => $email,
				'user_pass'    => wp_generate_password( 40, true, true ),
				'first_name'   => $first,
				'last_name'    => $last,
				'display_name' => trim( "$first $last" ),
				'role'         => get_role( 'customer' ) ? 'customer' : 'subscriber',
			)
		)
	);
	if ( is_wp_error( $id ) ) {
		return $id;
	}
	$billing = array(
		'address_1' => ces_ws_meta( $post_id, 'address1' ),
		'address_2' => ces_ws_meta( $post_id, 'address2' ),
		'city'      => ces_ws_meta( $post_id, 'city' ),
		'postcode'  => ces_ws_meta( $post_id, 'postcode' ),
	);
	$delivery = '' === ces_ws_meta( $post_id, 'delivery_address1' ) ? $billing : array(
		'address_1' => ces_ws_meta( $post_id, 'delivery_address1' ),
		'address_2' => ces_ws_meta( $post_id, 'delivery_address2' ),
		'city'      => ces_ws_meta( $post_id, 'delivery_city' ),
		'postcode'  => ces_ws_meta( $post_id, 'delivery_postcode' ),
	);
	$shared = array(
		'first_name' => $first,
		'last_name'  => $last,
		'company'    => ces_ws_meta( $post_id, 'business' ),
		'country'    => 'GB',
	);
	foreach ( array( 'billing' => $billing, 'shipping' => $delivery ) as $type => $address ) {
		foreach ( $shared + $address as $key => $value ) {
			update_user_meta( $id, "{$type}_{$key}", wp_slash( $value ) );
		}
	}
	update_user_meta( $id, 'billing_email', $email );
	update_user_meta( $id, 'billing_phone', wp_slash( ces_ws_meta( $post_id, 'phone' ) ) );
	return $id;
}

function ces_ws_decision_url( $post_id, $decision ) {
	return wp_nonce_url(
		admin_url( "admin-post.php?action=ces_ws_decide&decision=$decision&application=" . (int) $post_id ),
		"ces_ws_{$decision}_{$post_id}"
	);
}

add_action(
	'admin_post_ces_ws_decide',
	function () {
		$post_id  = absint( $_GET['application'] ?? 0 );
		$decision = sanitize_key( $_GET['decision'] ?? '' );
		check_admin_referer( "ces_ws_{$decision}_{$post_id}" );
		if ( ! current_user_can( CES_WS_CAP ) ) {
			wp_die( 'You don\'t have permission to do this.', '', array( 'response' => 403 ) );
		}
		$result = ces_ws_decide( $post_id, $decision );
		set_transient( 'ces_ws_notice_' . get_current_user_id(), is_wp_error( $result ) ? $result->get_error_message() : 'ok', MINUTE_IN_SECONDS );
		wp_safe_redirect( admin_url( "post.php?post=$post_id&action=edit" ) );
		exit;
	}
);

add_action(
	'admin_notices',
	function () {
		$key    = 'ces_ws_notice_' . get_current_user_id();
		$notice = get_transient( $key );
		if ( ! $notice ) {
			return;
		}
		delete_transient( $key );
		printf(
			'<div class="notice %s"><p>%s</p></div>',
			'ok' === $notice ? 'notice-success' : 'notice-error',
			esc_html( 'ok' === $notice ? 'Application updated.' : $notice )
		);
	}
);

/* ---------------------------------------------------------------------------
 * Application screens
 * ------------------------------------------------------------------------- */
function ces_ws_buttons( $post, $class = 'button' ) {
	$labels = array(
		'approve' => 'ces_removed' === $post->post_status ? 'Restore access' : 'Approve',
		'reject'  => 'Reject',
		'remove'  => 'Remove access',
	);
	$out = array();
	foreach ( ces_ws_decisions( $post->post_status ) as $decision ) {
		$out[ $decision ] = sprintf(
			'<a href="%s" class="%s" onclick="return confirm(\'%s\');">%s</a>',
			esc_url( ces_ws_decision_url( $post->ID, $decision ) ),
			esc_attr( $class . ( 'button' === $class && 'approve' === $decision ? ' button-primary' : '' ) ),
			esc_js( $labels[ $decision ] . '?' ),
			esc_html( $labels[ $decision ] )
		);
	}
	return $out;
}

add_action(
	'add_meta_boxes_' . CES_WS_TYPE,
	function () {
		// Applications are changed with the buttons below, not WordPress's Publish box.
		remove_meta_box( 'submitdiv', CES_WS_TYPE, 'side' );
		remove_meta_box( 'slugdiv', CES_WS_TYPE, 'normal' );
		add_meta_box( 'ces-ws-details', 'Application details', 'ces_ws_details_box', CES_WS_TYPE, 'normal', 'high' );
		add_meta_box( 'ces-ws-decision', 'Decision', 'ces_ws_decision_box', CES_WS_TYPE, 'side', 'high' );
	}
);

function ces_ws_details_box( $post ) {
	echo '<table class="widefat striped"><tbody>';
	foreach ( ces_ws_fields() as $key => list( $label ) ) {
		$value = ces_ws_meta( $post->ID, $key );
		if ( '' !== $value ) {
			printf( '<tr><th scope="row" style="width:220px">%s</th><td>%s</td></tr>', esc_html( $label ), esc_html( $value ) );
		}
	}
	printf(
		'<tr><th scope="row">Declaration</th><td>Confirmed on %s</td></tr></tbody></table>',
		esc_html( get_date_from_gmt( ces_ws_meta( $post->ID, 'declared_at' ), 'j F Y, H:i' ) )
	);
}

function ces_ws_decision_box( $post ) {
	printf( '<p><strong>Status:</strong> %s</p>', esc_html( CES_WS_STATUSES[ $post->post_status ] ?? $post->post_status ) );
	$decided = ces_ws_meta( $post->ID, 'decided_at' );
	if ( $decided ) {
		$staff = get_userdata( absint( ces_ws_meta( $post->ID, 'decided_by' ) ) );
		printf( '<p>Last updated %s%s</p>', esc_html( get_date_from_gmt( $decided, 'j F Y, H:i' ) ), $staff ? ' by ' . esc_html( $staff->display_name ) : '' );
	}
	if ( 'no' === ces_ws_meta( $post->ID, 'email_sent' ) ) {
		echo '<p style="color:#b32d2e">The last email couldn\'t be sent. Please contact the customer and check your email settings.</p>';
	}
	echo '<p>' . implode( ' ', ces_ws_buttons( $post ) ) . '</p>'; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in ces_ws_buttons().
	if ( 'ces_approved' === $post->post_status ) {
		echo '<p class="description">Deleting this application doesn\'t remove wholesale access. Use Remove access first.</p>';
	}
}

add_filter(
	'manage_' . CES_WS_TYPE . '_posts_columns',
	fn() => array( 'cb' => '<input type="checkbox">', 'title' => 'Business', 'ces_contact' => 'Contact', 'ces_town' => 'Town', 'ces_status' => 'Status', 'date' => 'Applied' )
);
add_action(
	'manage_' . CES_WS_TYPE . '_posts_custom_column',
	function ( $column, $post_id ) {
		if ( 'ces_contact' === $column ) {
			echo esc_html( ces_ws_meta( $post_id, 'name' ) ) . '<br>' . esc_html( ces_ws_meta( $post_id, 'email' ) );
		} elseif ( 'ces_town' === $column ) {
			echo esc_html( ces_ws_meta( $post_id, 'city' ) );
		} elseif ( 'ces_status' === $column ) {
			$status = get_post_status( $post_id );
			echo esc_html( CES_WS_STATUSES[ $status ] ?? $status );
		}
	},
	10,
	2
);
add_filter(
	'post_row_actions',
	function ( $actions, $post ) {
		if ( CES_WS_TYPE !== $post->post_type ) {
			return $actions;
		}
		unset( $actions['inline hide-if-no-js'] ); // Quick Edit could change the status without creating the account.
		return ces_ws_buttons( $post, '' ) + $actions;
	},
	10,
	2
);
add_filter(
	'bulk_actions-edit-' . CES_WS_TYPE,
	function ( $actions ) {
		unset( $actions['edit'] );
		return $actions;
	}
);

/* ---------------------------------------------------------------------------
 * Discount settings
 * ------------------------------------------------------------------------- */
add_action(
	'admin_menu',
	fn() => add_submenu_page( 'woocommerce', 'Wholesale discounts', 'Wholesale discounts', CES_WS_CAP, 'ces-wholesale', 'ces_ws_settings_page' ),
	60
);
add_filter( 'option_page_capability_ces_ws', fn() => CES_WS_CAP );
add_action( 'admin_init', fn() => register_setting( 'ces_ws', 'ces_ws_settings', array( 'sanitize_callback' => 'ces_ws_clean_settings' ) ) );

function ces_ws_clean_settings( $input ) {
	$current = ces_ws_settings();
	$input   = is_array( $input ) ? $input : array();
	$tiers   = array();
	foreach ( (array) ( $input['tiers'] ?? array() ) as $row ) {
		$min = absint( $row['min'] ?? 0 );
		$off = round( (float) ( $row['off'] ?? 0 ), 1 );
		if ( $min && $off > 0 ) {
			$tiers[] = array( 'min' => $min, 'off' => $off );
		}
	}
	usort( $tiers, fn( $a, $b ) => $a['min'] <=> $b['min'] );

	$previous = array( 'min' => 1, 'off' => 0 );
	foreach ( $tiers as $tier ) {
		if ( $tier['min'] > 200 || $tier['off'] > 50 || $tier['min'] <= $previous['min'] || $tier['off'] <= $previous['off'] ) {
			if ( function_exists( 'add_settings_error' ) ) {
				add_settings_error( 'ces_ws_settings', 'tiers', 'Discounts weren\'t changed. Use 2 to 200 items and up to 50%, with a bigger discount for each larger quantity.' );
			}
			$tiers = $current['tiers'];
			break;
		}
		$previous = $tier;
	}
	$email = sanitize_email( $input['email'] ?? '' );
	return array( 'tiers' => $tiers, 'email' => $email ? $email : $current['email'] );
}

function ces_ws_settings_page() {
	$settings = ces_ws_settings();
	$rows     = array_pad( array_values( $settings['tiers'] ), 5, array( 'min' => '', 'off' => '' ) );
	?>
	<div class="wrap">
		<h1>Wholesale discounts</h1>
		<?php settings_errors( 'ces_ws_settings' ); ?>
		<p>Only approved wholesale customers who are logged in get these discounts. They apply to the quantity of one product, and not on top of a sale price.<br>
		To include a product, edit it and tick <strong>Bulk discount available</strong> in the General tab.</p>
		<form method="post" action="options.php">
			<?php settings_fields( 'ces_ws' ); ?>
			<table class="widefat striped" style="max-width:420px">
				<thead><tr><th>Buy at least</th><th>Discount (%)</th></tr></thead>
				<tbody>
				<?php foreach ( $rows as $i => $row ) : ?>
					<tr>
						<td><input type="number" min="2" max="200" name="ces_ws_settings[tiers][<?php echo (int) $i; ?>][min]" value="<?php echo esc_attr( $row['min'] ); ?>" aria-label="Quantity"></td>
						<td><input type="number" min="0.1" max="50" step="0.1" name="ces_ws_settings[tiers][<?php echo (int) $i; ?>][off]" value="<?php echo esc_attr( $row['off'] ); ?>" aria-label="Discount percentage"></td>
					</tr>
				<?php endforeach; ?>
				</tbody>
			</table>
			<p class="description">Leave a row empty if you don't need it.</p>
			<p>
				<label for="ces-ws-email"><strong>Email new application alerts to</strong></label><br>
				<input id="ces-ws-email" type="email" class="regular-text" name="ces_ws_settings[email]" value="<?php echo esc_attr( $settings['email'] ); ?>">
			</p>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}

/* ---------------------------------------------------------------------------
 * "Bulk discount available" on products
 * ------------------------------------------------------------------------- */
add_action(
	'woocommerce_product_options_general_product_data',
	fn() => woocommerce_wp_checkbox(
		array(
			'id'          => CES_WS_BULK,
			'label'       => 'Bulk discount available',
			'description' => 'Approved wholesale customers get the discounts in WooCommerce > Wholesale discounts.',
		)
	)
);
add_action(
	'woocommerce_admin_process_product_object',
	function ( $product ) {
		// WooCommerce has already checked the nonce and permissions.
		$product->update_meta_data( CES_WS_BULK, isset( $_POST[ CES_WS_BULK ] ) ? 'yes' : 'no' ); // phpcs:ignore WordPress.Security.NonceVerification
	}
);
