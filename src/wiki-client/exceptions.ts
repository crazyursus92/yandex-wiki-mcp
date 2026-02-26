export class WikiError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number = 0) {
    super(message);
    this.name = 'WikiError';
    this.statusCode = statusCode;
  }
}

export class NotFound extends WikiError {
  constructor(message: string = 'Not found') {
    super(message, 404);
    this.name = 'NotFound';
  }
}

export class Unauthorized extends WikiError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401);
    this.name = 'Unauthorized';
  }
}

export class Forbidden extends WikiError {
  constructor(message: string = 'Forbidden') {
    super(message, 403);
    this.name = 'Forbidden';
  }
}

export class BadRequest extends WikiError {
  constructor(message: string = 'Bad request') {
    super(message, 400);
    this.name = 'BadRequest';
  }
}

export class ServerError extends WikiError {
  constructor(message: string = 'Server error') {
    super(message, 500);
    this.name = 'ServerError';
  }
}
