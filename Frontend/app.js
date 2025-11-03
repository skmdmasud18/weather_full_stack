const connectWalletBtn = document.getElementById("connectWalletBtn");
const submitForm = document.getElementById("submitForm");
const getForm = document.getElementById("getForm");
const resultsDiv = document.getElementById("results");

let contract;
let userAccount;

const abi = [
  {
    "inputs": [
      { "internalType": "string", "name": "_location", "type": "string" },
      { "internalType": "string", "name": "_condition", "type": "string" }
    ],
    "name": "submitPrediction",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_location", "type": "string" }
    ],
    "name": "getPredictionsByLocation",
    "outputs": [
      {
        "components": [
          { "internalType": "address", "name": "predictor", "type": "address" },
          { "internalType": "string", "name": "location", "type": "string" },
          { "internalType": "string", "name": "condition", "type": "string" },
          { "internalType": "uint256", "name": "timestamp", "type": "uint256" }
        ],
        "internalType": "struct WeatherPrediction.Prediction[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

// Replace with your deployed contract address
const contractAddress = "0x0607d93cd8c14465b7009adf94d31e4f1e21deb3";

async function connectWallet() {
  if (window.ethereum) {
    try {
      const accounts = await ethereum.request({ method: "eth_requestAccounts" });
      userAccount = accounts[0];
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      contract = new ethers.Contract(contractAddress, abi, signer);

      alert("✅ Wallet connected: " + userAccount);
    } catch (err) {
      console.error(err);
      alert("❌ Wallet connection failed.");
    }
  } else {
    alert("❌ Please install MetaMask.");
  }
}

async function submitPrediction(e) {
  e.preventDefault();
  if (!contract) return alert("⚠️ Connect your wallet first.");

  const location = document.getElementById("submitLocation").value.trim();
  const condition = document.getElementById("submitCondition").value;

  if (!location || !condition) return;

  try {
    const tx = await contract.submitPrediction(location, condition);
    await tx.wait();
    alert("✅ Prediction submitted successfully!");
    submitForm.reset();
  } catch (err) {
    console.error(err);
    alert("❌ Error submitting prediction.");
  }
}

async function getPredictions(e) {
  e.preventDefault();
  if (!contract) return alert("⚠️ Connect your wallet first.");

  const location = document.getElementById("getLocation").value.trim();
  if (!location) return;

  try {
    const predictions = await contract.getPredictionsByLocation(location);
    resultsDiv.innerHTML = `<h2>📍 Predictions for "${location}":</h2>`;

    if (predictions.length === 0) {
      resultsDiv.innerHTML += "<p>No predictions found.</p>";
    } else {
      predictions.forEach(pred => {
        const time = new Date(pred.timestamp * 1000).toLocaleString();
        resultsDiv.innerHTML += `
          <div class="card">
            <p><strong>Condition:</strong> ${pred.condition}</p>
            <p><strong>By:</strong> ${pred.predictor}</p>
            <p><strong>Time:</strong> ${time}</p>
          </div>`;
      });
    }
  } catch (err) {
    console.error(err);
    alert("❌ Error fetching predictions.");
  }
}

connectWalletBtn.addEventListener("click", connectWallet);
submitForm.addEventListener("submit", submitPrediction);
getForm.addEventListener("submit", getPredictions);
