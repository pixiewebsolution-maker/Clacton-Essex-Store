<?php
/**
 * Plugin Name: Clacton Essex – Combo offers
 * Description: Mix-and-match offers ("any 3 for £5", "buy 2, get 1 free") for the Next.js storefront.
 * Version:     1.0.0
 *
 * Install: copy this file to wp-content/mu-plugins/. It uses HEADLESS_FRONTEND_URL and
 * HEADLESS_REVALIDATE_SECRET from headless-revalidate.php to refresh the website when an offer changes.
 *
 * Staff use:
 *   WooCommerce > Combo offers   add, change, pause or end offers
 *
 * The storefront reads current offers from /wp-json/clacton/v1/combos and applies them in its basket and
 * checkout. Orders it creates show the offer price on each item. WooCommerce's own basket isn't used, so
 * these offers don't apply to orders placed in wp-admin.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const CES_COMBO_TYPE = 'ces_combo';
const CES_COMBO_CAP  = 'manage_woocommerce';
const CES_COMBO_ROWS = 3;

/* ---------------------------------------------------------------------------
 * Offer type
 * ------------------------------------------------------------------------- */
add_action(
	'init',
	function () {
		$caps = array_fill_keys(
			array( 'edit_post', 'read_post', 'delete_post', 'edit_posts', 'edit_others_posts', 'publish_posts', 'read_private_posts', 'delete_posts', 'delete_published_posts', 'edit_published_posts', 'create_posts' ),
			CES_COMBO_CAP
		);
		register_post_type(
			CES_COMBO_TYPE,
			array(
				'labels'              => array(
					'name'               => 'Combo offers',
					'singular_name'      => 'Combo offer',
					'add_new'            => 'Add offer',
					'add_new_item'       => 'Add combo offer',
					'edit_item'          => 'Edit combo offer',
					'new_item'           => 'New combo offer',
					'search_items'       => 'Search offers',
					'not_found'          => 'No combo offers yet.',
					'not_found_in_trash' => 'No combo offers in the bin.',
					'all_items'          => 'Combo offers',
				),
				'public'              => false,
				'publicly_queryable'  => false,
				'exclude_from_search' => true,
				'show_ui'             => true,
				'show_in_menu'        => 'woocommerce',
				'show_in_rest'        => false,
				'rewrite'             => false,
				'query_var'           => false,
				'supports'            => array( 'title' ),
				'capabilities'        => $caps,
				'map_meta_cap'        => false,
			)
		);
	}
);

add_filter(
	'enter_title_here',
	fn( $text, $post ) => CES_COMBO_TYPE === $post->post_type ? 'Offer name shown on the website, such as "Snack packets"' : $text,
	10,
	2
);

/* ---------------------------------------------------------------------------
 * Reading an offer
 * ------------------------------------------------------------------------- */
function ces_combo_get( $post_id ) {
	$deal = get_post_meta( $post_id, '_ces_combo_deal', true );
	return array(
		'deal'       => is_array( $deal ) ? $deal : array( 'kind' => 'price', 'tiers' => array() ),
		'products'   => array_map( 'intval', (array) get_post_meta( $post_id, '_ces_combo_products', true ) ),
		'categories' => array_map( 'intval', (array) get_post_meta( $post_id, '_ces_combo_categories', true ) ),
		'starts'     => (string) get_post_meta( $post_id, '_ces_combo_starts', true ),
		'ends'       => (string) get_post_meta( $post_id, '_ces_combo_ends', true ),
	);
}

function ces_combo_money( $amount ) {
	$amount = (float) $amount;
	return '£' . ( floor( $amount ) === $amount ? number_format( $amount ) : number_format( $amount, 2 ) );
}

/** "Any 3 for £5, any 5 for £8" or "Buy 2, get 1 free" */
function ces_combo_label( array $deal ) {
	if ( 'free' === ( $deal['kind'] ?? '' ) ) {
		return sprintf( 'Buy %d, get %d free', $deal['buy'] ?? 0, $deal['get'] ?? 0 );
	}
	$parts = array();
	foreach ( (array) ( $deal['tiers'] ?? array() ) as $tier ) {
		$parts[] = sprintf( '%s %d for %s', $parts ? 'any' : 'Any', $tier['qty'], ces_combo_money( $tier['price'] ) );
	}
	return $parts ? implode( ', ', $parts ) : 'Not set';
}

/** Published products in the offer, from the chosen products and categories. */
function ces_combo_product_ids( array $offer ) {
	$ids = $offer['products'];
	if ( $offer['categories'] ) {
		$ids = array_merge(
			$ids,
			get_posts(
				array(
					'post_type'      => 'product',
					'post_status'    => 'publish',
					'posts_per_page' => 500,
					'fields'         => 'ids',
					'no_found_rows'  => true,
					'tax_query'      => array( // phpcs:ignore WordPress.DB.SlowDBQuery
						array(
							'taxonomy'         => 'product_cat',
							'terms'            => $offer['categories'],
							'include_children' => true,
						),
					),
				)
			)
		);
	}
	$ids = array_values( array_unique( array_filter( array_map( 'intval', $ids ) ) ) );
	return array_values( array_filter( $ids, fn( $id ) => 'publish' === get_post_status( $id ) && 'product' === get_post_type( $id ) ) );
}

/** Whether a published offer is running today (shop time). */
function ces_combo_is_running( array $offer ) {
	$today = wp_date( 'Y-m-d' );
	return ( '' === $offer['starts'] || $offer['starts'] <= $today ) && ( '' === $offer['ends'] || $offer['ends'] >= $today );
}

/* ---------------------------------------------------------------------------
 * Edit screen
 * ------------------------------------------------------------------------- */
add_action(
	'add_meta_boxes_' . CES_COMBO_TYPE,
	function () {
		add_meta_box( 'ces-combo-deal', 'Offer', 'ces_combo_deal_box', CES_COMBO_TYPE, 'normal', 'high' );
		add_meta_box( 'ces-combo-products', 'Products in this offer', 'ces_combo_products_box', CES_COMBO_TYPE, 'normal' );
		add_meta_box( 'ces-combo-dates', 'Dates', 'ces_combo_dates_box', CES_COMBO_TYPE, 'side' );
	}
);

// WooCommerce's product search box: WooCommerce loads it on its own screens, so count these as its screens.
add_filter( 'woocommerce_screen_ids', fn( $ids ) => array_merge( (array) $ids, array( CES_COMBO_TYPE, 'edit-' . CES_COMBO_TYPE ) ) );
add_action(
	'admin_enqueue_scripts',
	function () {
		$screen = get_current_screen();
		if ( $screen && CES_COMBO_TYPE === $screen->post_type && wp_script_is( 'wc-enhanced-select', 'registered' ) ) {
			wp_enqueue_script( 'wc-enhanced-select' );
			wp_enqueue_style( 'woocommerce_admin_styles' );
		}
	},
	20 // after WooCommerce registers them
);

function ces_combo_deal_box( $post ) {
	$offer = ces_combo_get( $post->ID );
	$deal  = $offer['deal'];
	$kind  = 'free' === ( $deal['kind'] ?? '' ) ? 'free' : 'price';
	$tiers = array_pad( array_values( (array) ( $deal['tiers'] ?? array() ) ), CES_COMBO_ROWS, array( 'qty' => '', 'price' => '' ) );
	wp_nonce_field( 'ces_combo_save', 'ces_combo_nonce' );
	?>
	<p>Customers can mix any products in this offer. The website groups their basket in the way that saves them the most, and never charges more than the normal prices.</p>
	<fieldset>
		<p><label><input type="radio" name="ces_combo[kind]" value="price" <?php checked( $kind, 'price' ); ?>> <strong>A set price</strong>, such as any 3 for £5</label></p>
		<table class="widefat striped" style="max-width:420px;margin:0 0 16px 24px">
			<thead><tr><th>Any</th><th>For (£)</th></tr></thead>
			<tbody>
			<?php foreach ( $tiers as $i => $tier ) : ?>
				<tr>
					<td><input type="number" min="2" max="50" name="ces_combo[tiers][<?php echo (int) $i; ?>][qty]" value="<?php echo esc_attr( $tier['qty'] ); ?>" aria-label="Number of items"></td>
					<td><input type="number" min="0.01" step="0.01" name="ces_combo[tiers][<?php echo (int) $i; ?>][price]" value="<?php echo esc_attr( $tier['price'] ); ?>" aria-label="Price in pounds"></td>
				</tr>
			<?php endforeach; ?>
			</tbody>
		</table>
		<p style="margin-left:24px" class="description">Add another row for a better price on more items, such as any 5 for £8. Leave rows you don't need empty.</p>
		<p><label><input type="radio" name="ces_combo[kind]" value="free" <?php checked( $kind, 'free' ); ?>> <strong>Free items</strong>: buy
			<input type="number" min="1" max="20" style="width:64px" name="ces_combo[buy]" value="<?php echo esc_attr( $deal['buy'] ?? 2 ); ?>" aria-label="Items to buy">, get
			<input type="number" min="1" max="10" style="width:64px" name="ces_combo[get]" value="<?php echo esc_attr( $deal['get'] ?? 1 ); ?>" aria-label="Items free"> free</label></p>
		<p style="margin-left:24px" class="description">The cheapest items in each group are free.</p>
	</fieldset>
	<?php
}

function ces_combo_products_box( $post ) {
	$offer = ces_combo_get( $post->ID );
	?>
	<p><label for="ces-combo-products"><strong>Products</strong></label><br>
		<select id="ces-combo-products" class="wc-product-search" multiple="multiple" style="width:100%" name="ces_combo[products][]" data-placeholder="Search for a product" data-action="woocommerce_json_search_products">
			<?php foreach ( $offer['products'] as $id ) : ?>
				<?php $product = wc_get_product( $id ); ?>
				<?php if ( $product ) : ?>
					<option value="<?php echo (int) $id; ?>" selected="selected"><?php echo esc_html( wp_strip_all_tags( $product->get_formatted_name() ) ); ?></option>
				<?php endif; ?>
			<?php endforeach; ?>
		</select>
	</p>
	<p><strong>Or whole categories</strong></p>
	<div style="max-height:220px;overflow:auto;border:1px solid #dcdcde;padding:8px 12px">
		<?php
		$terms = get_terms(
			array(
				'taxonomy'   => 'product_cat',
				'hide_empty' => false,
			)
		);
		foreach ( is_array( $terms ) ? $terms : array() as $term ) :
			?>
			<label style="display:block;margin:4px 0"><input type="checkbox" name="ces_combo[categories][]" value="<?php echo (int) $term->term_id; ?>" <?php checked( in_array( $term->term_id, $offer['categories'], true ) ); ?>> <?php echo esc_html( $term->name ); ?></label>
		<?php endforeach; ?>
	</div>
	<p class="description">A product can only be in one offer at a time. If it's in more than one, the oldest offer is used. Products in an offer don't get wholesale bulk discounts as well.</p>
	<?php
}

function ces_combo_dates_box( $post ) {
	$offer = ces_combo_get( $post->ID );
	?>
	<p><label for="ces-combo-starts">First day</label><br><input id="ces-combo-starts" type="date" name="ces_combo[starts]" value="<?php echo esc_attr( $offer['starts'] ); ?>"></p>
	<p><label for="ces-combo-ends">Last day</label><br><input id="ces-combo-ends" type="date" name="ces_combo[ends]" value="<?php echo esc_attr( $offer['ends'] ); ?>"></p>
	<p class="description">Leave empty to start now and keep going. To pause an offer, switch it to Draft.</p>
	<?php
}

/* ---------------------------------------------------------------------------
 * Saving
 * ------------------------------------------------------------------------- */
function ces_combo_date( $value ) {
	$value = is_string( $value ) ? trim( $value ) : '';
	return preg_match( '/^\d{4}-\d{2}-\d{2}$/', $value ) ? $value : '';
}

add_action(
	'save_post_' . CES_COMBO_TYPE,
	function ( $post_id ) {
		if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
			return;
		}
		if ( ! isset( $_POST['ces_combo_nonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['ces_combo_nonce'] ) ), 'ces_combo_save' ) ) {
			return;
		}
		if ( ! current_user_can( CES_COMBO_CAP ) ) {
			return;
		}
		$input = isset( $_POST['ces_combo'] ) && is_array( $_POST['ces_combo'] ) ? wp_unslash( $_POST['ces_combo'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- each field is cleaned below
		$error = '';

		if ( 'free' === ( $input['kind'] ?? '' ) ) {
			$buy = absint( $input['buy'] ?? 0 );
			$get = absint( $input['get'] ?? 0 );
			if ( $buy < 1 || $buy > 20 || $get < 1 || $get > 10 ) {
				$error = 'Use buy 1 to 20 and get 1 to 10 free.';
				$buy   = 2;
				$get   = 1;
			}
			$deal = array( 'kind' => 'free', 'buy' => $buy, 'get' => $get );
		} else {
			$tiers = array();
			foreach ( (array) ( $input['tiers'] ?? array() ) as $row ) {
				$qty   = absint( $row['qty'] ?? 0 );
				$price = round( (float) ( $row['price'] ?? 0 ), 2 );
				if ( ! $qty && ! $price ) {
					continue;
				}
				if ( $qty < 2 || $qty > 50 || $price <= 0 || $price >= 10000 ) {
					$error = 'Each row needs 2 to 50 items and a price.';
					continue;
				}
				$tiers[ $qty ] = array( 'qty' => $qty, 'price' => $price );
			}
			ksort( $tiers );
			if ( ! $tiers ) {
				$error = $error ? $error : 'Add at least one price, such as any 3 for £5.';
			}
			$deal = array( 'kind' => 'price', 'tiers' => array_values( $tiers ) );
		}

		$products   = array_values( array_unique( array_filter( array_map( 'absint', (array) ( $input['products'] ?? array() ) ) ) ) );
		$categories = array_values( array_unique( array_filter( array_map( 'absint', (array) ( $input['categories'] ?? array() ) ) ) ) );
		if ( ! $products && ! $categories ) {
			$error = $error ? $error : 'Choose the products or categories in this offer.';
		}
		$starts = ces_combo_date( $input['starts'] ?? '' );
		$ends   = ces_combo_date( $input['ends'] ?? '' );
		if ( $starts && $ends && $ends < $starts ) {
			$error = $error ? $error : 'The last day is before the first day.';
		}

		update_post_meta( $post_id, '_ces_combo_deal', $deal );
		update_post_meta( $post_id, '_ces_combo_products', $products );
		update_post_meta( $post_id, '_ces_combo_categories', $categories );
		update_post_meta( $post_id, '_ces_combo_starts', $starts );
		update_post_meta( $post_id, '_ces_combo_ends', $ends );

		// An offer with a problem is kept as a draft, so it never shows half set up.
		if ( $error ) {
			set_transient( 'ces_combo_error_' . get_current_user_id(), $error, 60 );
			if ( 'publish' === get_post_status( $post_id ) ) {
				unset( $_POST['ces_combo_nonce'] ); // so this function doesn't run again for the update below
				wp_update_post( array( 'ID' => $post_id, 'post_status' => 'draft' ) );
			}
		}
	}
);

add_action(
	'admin_notices',
	function () {
		$key   = 'ces_combo_error_' . get_current_user_id();
		$error = get_transient( $key );
		if ( $error ) {
			delete_transient( $key );
			printf( '<div class="notice notice-error"><p><strong>The offer is saved as a draft and isn\'t on the website.</strong> %s</p></div>', esc_html( $error ) );
		}
	}
);

/** Refresh the website whenever an offer changes. */
function ces_combo_refresh( $post_id ) {
	if ( CES_COMBO_TYPE === get_post_type( $post_id ) && function_exists( 'ces_headless_revalidate' ) ) {
		ces_headless_revalidate( array( 'offers' ) );
	}
}
add_action( 'save_post_' . CES_COMBO_TYPE, 'ces_combo_refresh', 20 );
add_action( 'trashed_post', 'ces_combo_refresh' );
add_action( 'untrashed_post', 'ces_combo_refresh' );
add_action( 'before_delete_post', 'ces_combo_refresh' );

/* ---------------------------------------------------------------------------
 * Offer list
 * ------------------------------------------------------------------------- */
add_filter(
	'manage_' . CES_COMBO_TYPE . '_posts_columns',
	fn( $columns ) => array(
		'cb'           => $columns['cb'],
		'title'        => 'Offer',
		'ces_deal'     => 'Deal',
		'ces_products' => 'Products',
		'ces_dates'    => 'Dates',
		'ces_live'     => 'On the website',
	)
);
add_action(
	'manage_' . CES_COMBO_TYPE . '_posts_custom_column',
	function ( $column, $post_id ) {
		$offer = ces_combo_get( $post_id );
		if ( 'ces_deal' === $column ) {
			echo esc_html( ces_combo_label( $offer['deal'] ) );
		} elseif ( 'ces_products' === $column ) {
			echo (int) count( ces_combo_product_ids( $offer ) );
		} elseif ( 'ces_dates' === $column ) {
			$from = $offer['starts'] ? wp_date( 'j M Y', strtotime( $offer['starts'] ) ) : 'Now';
			$to   = $offer['ends'] ? wp_date( 'j M Y', strtotime( $offer['ends'] ) ) : 'no end date';
			echo esc_html( "$from to $to" );
		} elseif ( 'ces_live' === $column ) {
			echo 'publish' === get_post_status( $post_id ) && ces_combo_is_running( $offer ) ? 'Yes' : 'No';
		}
	},
	10,
	2
);

/* ---------------------------------------------------------------------------
 * REST API for the storefront (public: these are the prices everyone sees)
 * ------------------------------------------------------------------------- */
add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'clacton/v1',
			'/combos',
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true',
				'callback'            => 'ces_combo_rest',
			)
		);
	}
);

function ces_combo_rest() {
	$posts  = get_posts(
		array(
			'post_type'      => CES_COMBO_TYPE,
			'post_status'    => 'publish',
			'posts_per_page' => 100,
			'orderby'        => 'date',
			'order'          => 'ASC',
			'no_found_rows'  => true,
		)
	);
	$offers = array();
	foreach ( $posts as $post ) {
		$offer = ces_combo_get( $post->ID );
		if ( ! ces_combo_is_running( $offer ) ) {
			continue;
		}
		$ids = ces_combo_product_ids( $offer );
		if ( ! $ids ) {
			continue;
		}
		$offers[] = array(
			'id'         => $post->ID,
			'slug'       => $post->post_name ? $post->post_name : 'offer-' . $post->ID,
			'title'      => wp_strip_all_tags( get_the_title( $post ) ),
			'deal'       => $offer['deal'],
			'productIds' => $ids,
			'ends'       => $offer['ends'] ? $offer['ends'] : null,
		);
	}
	return $offers;
}
