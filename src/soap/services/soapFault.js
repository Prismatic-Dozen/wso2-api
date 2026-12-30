const createSoapFault = (err) => {
  const isClientError = err.statusCode && err.statusCode < 500;
  return {
    Fault: {
      faultcode: isClientError ? 'soap:Client' : 'soap:Server',
      faultstring: err.message || 'Internal SOAP error',
      detail: {
        errorCode: err.code || 'INTERNAL_ERROR',
        ...(err.details ? { validationErrors: err.details } : {}),
      },
    },
  };
};

module.exports = {
  createSoapFault,
};
