module gamefi::game_token {
    use sui::coin::{Self, TreasuryCap, CoinMetadata};
    use sui::transfer;
    use sui::tx_context::{Self as tx_context, TxContext};
    use sui::url::{Self, Url};
    use std::option;

    /// The game token type (one-time witness)
    struct GAME_TOKEN has drop {}

    /// Initialize the game token
    fun init(witness: GAME_TOKEN, ctx: &mut TxContext) {
        let (treasury_cap, metadata) = coin::create_currency<GAME_TOKEN>(
            witness,
            9, // decimals
            b"GameFi Token", // symbol
            b"GFT", // name
            b"Token for GameFi platform", // description
            option::none<Url>(), // icon_url
            ctx,
        );
        
        let sender = tx_context::sender(ctx);
        
        // Transfer treasury cap to sender (they can mint tokens)
        // Explicitly handle the transfer to ensure no unused values
        transfer::public_transfer(treasury_cap, sender);
        
        // Transfer metadata to sender (they own it and can share it later if needed)
        // Explicitly handle the transfer to ensure no unused values
        transfer::public_transfer(metadata, sender);
        
        // The witness is automatically dropped at the end of the function
    }

    /// Mint tokens to an address (only treasury cap holder can call)
    public fun mint(
        treasury_cap: &mut TreasuryCap<GAME_TOKEN>,
        recipient: address,
        amount: u64,
        ctx: &mut TxContext
    ) {
        coin::mint_and_transfer(treasury_cap, amount, recipient, ctx);
    }

    /// Mint reward tokens (simplified - in production you'd add access control)
    public fun mint_reward(
        treasury_cap: &mut TreasuryCap<GAME_TOKEN>,
        recipient: address,
        amount: u64,
        ctx: &mut TxContext
    ) {
        coin::mint_and_transfer(treasury_cap, amount, recipient, ctx);
    }
}
