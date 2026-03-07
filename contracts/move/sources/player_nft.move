module gamefi::player_nft {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use std::string::{Self, String};

    /// Player NFT object
    struct PlayerNFT has key, store {
        id: UID,
        name: String,
        position: String,
        level: u64,
    }

    /// Mint a new player NFT
    public entry fun mint_player(
        name: vector<u8>,
        position: vector<u8>,
        recipient: address,
        ctx: &mut TxContext
    ) {
        let name_string = string::utf8(name);
        let position_string = string::utf8(position);
        
        let nft = PlayerNFT {
            id: object::new(ctx),
            name: name_string,
            position: position_string,
            level: 1,
        };
        
        transfer::public_transfer(nft, recipient);
    }

    /// Get player name (view function)
    public fun get_name(nft: &PlayerNFT): String {
        nft.name
    }

    /// Get player position (view function)
    public fun get_position(nft: &PlayerNFT): String {
        nft.position
    }

    /// Get player level (view function)
    public fun get_level(nft: &PlayerNFT): u64 {
        nft.level
    }
}

