module gamefi::test_token {
    use sui::coin::{Self, TreasuryCap, CoinMetadata};
    use sui::transfer;
    use sui::tx_context::{Self as tx_context, TxContext};
    use std::option;

    /// The test token type (one-time witness)
    struct TEST_TOKEN has drop {}

    /// Initialize the test token - minimal version
    fun init(witness: TEST_TOKEN, ctx: &mut TxContext) {
        let (treasury_cap, metadata) = coin::create_currency<TEST_TOKEN>(
            witness,
            9,
            b"TEST",
            b"Test Token",
            b"Test",
            option::none(),
            ctx,
        );
        
        // Transfer treasury cap
        transfer::public_transfer(treasury_cap, tx_context::sender(ctx));
        
        // Transfer metadata (must be transferred, can't be dropped)
        transfer::public_transfer(metadata, tx_context::sender(ctx));
    }
}

