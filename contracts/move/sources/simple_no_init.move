module gamefi::simple_no_init {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self as tx_context, TxContext};

    /// Simple state object - no init function
    struct SimpleState has key {
        id: UID,
        value: u64,
    }

    /// Create and share a simple state object
    public entry fun create_state(value: u64, ctx: &mut TxContext) {
        let state = SimpleState {
            id: object::new(ctx),
            value,
        };
        transfer::share_object(state);
    }

    /// Update the value
    public entry fun update_value(state: &mut SimpleState, new_value: u64) {
        state.value = new_value;
    }

    /// Get the value
    public fun get_value(state: &SimpleState): u64 {
        state.value
    }
}


