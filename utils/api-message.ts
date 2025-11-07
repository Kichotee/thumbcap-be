interface ResponseStructure {
  statusCode: number;
  message: string;
  cause?: string;
  data?: Record<string, string | number | any>;
}

export class AppAPIError extends Error {
  statusCode;
  timestamp;
  constructor({ statusCode, message, cause = "" }: ResponseStructure) {
    super(message);
    this.statusCode = statusCode;
    this.timestamp = new Date(Date.now());
    this.cause = cause;
  }
}

export class AppAPISuccess {
  statusCode;
  message;
  data;
  timestamp;
  constructor({ statusCode, data, message = "success" }: ResponseStructure) {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.timestamp = new Date(Date.now());
  }
}
