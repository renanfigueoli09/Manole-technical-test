import {
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { HttpExceptionFilter } from './http-exception.filter';

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;
  let response: Partial<Response>;
  let request: Partial<Request>;
  let host: Partial<ArgumentsHost>;
  let loggerErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    filter = new HttpExceptionFilter();

    response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    request = {
      url: '/tasks',
      method: 'POST',
    };

    host = {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: jest.fn().mockReturnValue(response),
        getRequest: jest.fn().mockReturnValue(request),
      }),
    };

    loggerErrorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation();
    jest
      .spyOn(Date.prototype, 'toISOString')
      .mockReturnValue('2026-05-06T12:00:00.000Z');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should return a formatted response when the exception response is a string', () => {
    const exception = new HttpException('Invalid data', HttpStatus.BAD_REQUEST);

    filter.catch(exception, host as ArgumentsHost);

    expect(response.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(response.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.BAD_REQUEST,
      timestamp: '2026-05-06T12:00:00.000Z',
      path: '/tasks',
      method: 'POST',
      message: 'Invalid data',
    });
    expect(loggerErrorSpy).not.toHaveBeenCalled();
  });

  it('should return a formatted response when the exception response is an object', () => {
    const exception = new HttpException(
      {
        message: 'Validation failed',
        error: 'Bad Request',
      },
      HttpStatus.BAD_REQUEST,
    );

    filter.catch(exception, host as ArgumentsHost);

    expect(response.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(response.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.BAD_REQUEST,
      timestamp: '2026-05-06T12:00:00.000Z',
      path: '/tasks',
      method: 'POST',
      message: 'Validation failed',
      error: 'Bad Request',
    });
    expect(loggerErrorSpy).not.toHaveBeenCalled();
  });

  it('should log the error when the status is greater than or equal to 500', () => {
    const exception = new HttpException(
      'Internal server error',
      HttpStatus.INTERNAL_SERVER_ERROR,
    );

    filter.catch(exception, host as ArgumentsHost);

    expect(loggerErrorSpy).toHaveBeenCalledWith(
      'POST /tasks - 500',
      expect.any(String),
    );
    expect(response.status).toHaveBeenCalledWith(
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(response.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      timestamp: '2026-05-06T12:00:00.000Z',
      path: '/tasks',
      method: 'POST',
      message: 'Internal server error',
    });
  });

  it('should not log the error when the status is below 500', () => {
    const exception = new HttpException(
      'Unauthorized',
      HttpStatus.UNAUTHORIZED,
    );

    filter.catch(exception, host as ArgumentsHost);

    expect(loggerErrorSpy).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledWith(HttpStatus.UNAUTHORIZED);
    expect(response.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.UNAUTHORIZED,
      timestamp: '2026-05-06T12:00:00.000Z',
      path: '/tasks',
      method: 'POST',
      message: 'Unauthorized',
    });
  });
});
