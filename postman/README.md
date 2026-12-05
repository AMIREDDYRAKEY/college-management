# Postman API Testing

1. Start the backend and confirm `GET http://localhost:5000/health` returns HTTP 200.
2. Import the collection and the local environment JSON files.
3. Set `adminEmail` and `adminPassword` locally in Postman. Do not commit real credentials.
4. Run **Login - valid Admin** first. It saves the JWT into `token`.
5. Run the folders in sequence. The create requests save generated document IDs for their update, delete, and payment requests.

The collection expects the API prefix `http://localhost:5000/api`, a `/health` endpoint outside the prefix, and JSON response envelopes using `success`, `data`, and `message`. Adjust only the base variables if deployment URLs change.

Run against the dedicated test database. The collection creates and deletes test records and records a simulated payment.
