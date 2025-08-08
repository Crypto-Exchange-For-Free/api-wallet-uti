export class BadRequestError {
  message: string;
  data: object;

  constructor(message: string, data?: object) {
    this.message = message || 'Bad Request';
    this.data = data || {};
  }
}
