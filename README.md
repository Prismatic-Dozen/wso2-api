# Balance Inquire API (REST + SOAP)

Production-structured Node.js + Express service exposing the same `balanceInquire` operation over both **REST** and **SOAP**, with centralized validation, CORS management, security headers, request tracing (`X-Request-Id`), and error handling.

## Project Structure

```text
src/
├── config/
│   ├── cors.js                 # CORS allowlist, headers (incl. SOAPAction), preflight config
│   └── env.js                  # Environment variable parsing
├── data/
│   └── accounts.store.js       # Seeded sample accounts
├── middleware/
│   ├── errorHandler.js         # AppError, 404, and global JSON error handler
│   └── requestId.js            # X-Request-Id generation & propagation
├── rest/
│   ├── controllers/
│   │   └── balance.controller.js
│   └── routes/
│       └── balance.routes.js   # POST /api/v1/accounts/balance-inquire
├── services/
│   └── balance.service.js      # Shared balanceInquire business logic
├── soap/
│   ├── index.js                # SOAP listener mounting
│   ├── services/
│   │   └── balance.soap.js     # SOAP port implementation + SOAP Faults
│   └── wsdl/
│       └── balanceInquire.wsdl # WSDL 1.1 contract
├── validators/
│   └── balance.validator.js    # Joi payload validation
├── app.js                      # Express app assembly
└── server.js                   # HTTP server & graceful shutdown
tests/
└── balance.test.js             # Automated REST, SOAP, and CORS tests
```

## Setup & Run

```bash
npm install
npm start       # or npm run dev
npm test        # run automated tests
```

Copy `.env.example` to `.env` to customize `PORT`, `CORS_ORIGINS`, etc.

## Endpoints

| Channel | Method | URL |
| --- | --- | --- |
| Health | `GET` | `/health` |
| REST | `POST` | `/api/v1/accounts/balance-inquire` |
| SOAP | `POST` | `/soap/v1/balance-inquire` |
| WSDL | `GET` | `/soap/v1/balance-inquire?wsdl` |

### REST Request Example

```json
{
  "accountNo": "123456789012",
  "ifscCode": "SBIN0001234",
  "bankName": "State Bank of India",
  "accountHolderName": "Rahul Sharma",
  "branchName": "MG Road"
}
```

### SOAP Request Example

```xml
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:tns="http://api.banking.local/soap/v1/balance-inquire">
  <soapenv:Header/>
  <soapenv:Body>
    <tns:balanceInquireRequest>
      <tns:accountNo>123456789012</tns:accountNo>
      <tns:ifscCode>SBIN0001234</tns:ifscCode>
      <tns:bankName>State Bank of India</tns:bankName>
      <tns:accountHolderName>Rahul Sharma</tns:accountHolderName>
      <tns:branchName>MG Road</tns:branchName>
    </tns:balanceInquireRequest>
  </soapenv:Body>
</soapenv:Envelope>
```
