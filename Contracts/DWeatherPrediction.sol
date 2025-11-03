// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

contract WeatherPrediction {
    struct Prediction {
        address predictor;
        string location;
        string condition;
        uint timestamp;
    }

    Prediction[] private predictions;

    event PredictionSubmitted(address indexed predictor, string location, string condition, uint timestamp);

    // Function to submit a prediction
    function submitPrediction(string memory _location, string memory _condition) public {
        predictions.push(Prediction(msg.sender, _location, _condition, block.timestamp));
        emit PredictionSubmitted(msg.sender, _location, _condition, block.timestamp);
    }

    // Retrieve predictions for a specific location
    function getPredictionsByLocation(string memory _location) public view returns (Prediction[] memory) {
        uint count = 0;

        for (uint i = 0; i < predictions.length; i++) {
            if (keccak256(bytes(predictions[i].location)) == keccak256(bytes(_location))) {
                count++;
            }
        }

        Prediction[] memory result = new Prediction[](count);
        uint index = 0;

        for (uint i = 0; i < predictions.length; i++) {
            if (keccak256(bytes(predictions[i].location)) == keccak256(bytes(_location))) {
                result[index] = predictions[i];
                index++;
            }
        }

        return result;
    }

    // Get the total number of predictions
    function getAllPredictionsCount() public view returns (uint) {
        return predictions.length;
    }

    // Get a prediction by index (for testing / pagination)
    function getPredictionByIndex(uint index) public view returns (address, string memory, string memory, uint) {
        require(index < predictions.length, "Invalid index");
        Prediction memory p = predictions[index];
        return (p.predictor, p.location, p.condition, p.timestamp);
    }
}
