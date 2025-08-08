export const outputSuccessWrapper = (data: any, cached: boolean) => {
  return {
    data,
    cached,
    timestamp: new Date().toISOString(),
  };
};

export const outputErrorWrapper = (messages: string | string[]) => {
  return {
    statusCode: 400,
    errors: messages instanceof Array ? messages : [messages],
    timestamp: new Date().toISOString(),
  };
};
