#!/bin/bash

# Initialize Sui CLI for OneChain testnet

echo "Initializing Sui CLI for OneChain testnet..."
echo ""

# Create config directory if it doesn't exist
mkdir -p ~/.sui/sui_config

# Check if config already exists
if [ -f ~/.sui/sui_config/client.yaml ]; then
    echo "✅ Sui CLI config already exists"
    sui client envs
else
    echo "📝 Creating initial config..."
    
    # Create a basic config file
    cat > ~/.sui/sui_config/client.yaml <<EOF
envs:
  - alias: testnet
    rpc: "https://rpc-testnet.onelabs.cc:443"
    ws: ~
active_env: testnet
EOF

    echo "✅ Config file created"
    echo ""
    echo "Next steps:"
    echo "1. Import your key: sui client new-address ed25519"
    echo "2. Set active address: sui client active-address set <your_address>"
    echo "3. Check balance: sui client gas"
fi

echo ""
echo "Current environments:"
sui client envs

