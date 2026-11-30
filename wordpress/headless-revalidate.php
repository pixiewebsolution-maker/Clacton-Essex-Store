<?php
/**
 * Plugin Name: Clacton Essex – Headless storefront bridge
 * Description: Tells the Next.js storefront to refresh its cache when products, categories or posts change,
 *              and sends wp-admin "View" links to the storefront.
 * Version:     1.0.0
 *
 * Install: copy this file to wp-content/mu-plugins/ and add to wp-config.php:
 *   define( 'HEADLESS_FRONTEND_URL', 'https://www.your-storefront.co.uk' );
 *   define( 'HEADLESS_REVALIDATE_SECRET', 'same value as REVALIDATE_SECRET in the Next.js .env' );
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function ces_headless_revalidate( array $tags ) {
	if ( ! defined( 'HEADLESS_FRONTEND_URL' ) || ! defined( 'HEADLESS_REVALIDATE_SECRET' ) ) {
		return;
	}
	wp_remote_post(
		trailingslashit( HEADLESS_FRONTEND_URL ) . 'api/revalidate',
		array(
			'blocking' => false,
			'timeout'  => 3,
			'headers'  => array(
				'Content-Type'        => 'application/json',
				'x-revalidate-secret' => HEADLESS_REVALIDATE_SECRET,
			),
			'body'     => wp_json_encode( array( 'tags' => array_values( array_unique( $tags ) ) ) ),
		)
	);
}

// Products & posts
add_action(
	'save_post',
	function ( $post_id, $post ) {
		if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
			return;
		}
		if ( 'product' === $post->post_type ) {
			ces_headless_revalidate( array( 'products', 'categories', 'product:' . $post->post_name ) );
		} elseif ( 'post' === $post->post_type ) {
			ces_headless_revalidate( array( 'posts', 'post:' . $post->post_name ) );
		}
	},
	10,
	2
);

// Stock changes from orders placed through the storefront
add_action( 'woocommerce_product_set_stock', fn() => ces_headless_revalidate( array( 'products' ) ) );
add_action( 'woocommerce_variation_set_stock', fn() => ces_headless_revalidate( array( 'products' ) ) );

// Category edits
foreach ( array( 'created_product_brand', 'edited_product_brand', 'delete_product_brand' ) as $hook ) {
	add_action( $hook, fn() => ces_headless_revalidate( array( 'brands', 'products' ) ) );
}
foreach ( array( 'created_product_cat', 'edited_product_cat', 'delete_product_cat' ) as $hook ) {
	add_action( $hook, fn() => ces_headless_revalidate( array( 'categories', 'products' ) ) );
}

// "View product" in wp-admin opens the storefront
add_filter(
	'post_type_link',
	function ( $url, $post ) {
		if ( defined( 'HEADLESS_FRONTEND_URL' ) && 'product' === $post->post_type ) {
			return trailingslashit( HEADLESS_FRONTEND_URL ) . 'product/' . $post->post_name;
		}
		return $url;
	},
	10,
	2
);
