import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { LocalizedText } from '../api/types';

/** A text in both languages is a name, such as a product's, shown in the reader's. */
export type MessageArg = string | number | LocalizedText;
export type MessageArgs = Readonly<Record<string, MessageArg>>;

/** A text of the catalogue with what goes in it. */
export interface Message {
  code: string;
  args?: MessageArgs;
}

interface ProblemDetail extends Message {
  errors?: Record<string, Message>;
}

/** What failed, as the back end says it, or as the status tells when something in front of it answered. */
export function messageOf(error: unknown): Message {
  const problem = problemOf(error);
  if (problem) {
    return { code: problem.code, args: problem.args };
  }
  switch (error instanceof HttpErrorResponse && error.status) {
    case HttpStatusCode.PayloadTooLarge:
      return { code: 'errors.status.413' };
    case HttpStatusCode.BadGateway:
    case HttpStatusCode.ServiceUnavailable:
    case HttpStatusCode.GatewayTimeout:
      return { code: 'errors.status.503' };
    default:
      return { code: 'errors.status.500' };
  }
}

/** What is wrong with each field of a form, by the field's name; empty when the failure is not about the fields. */
export function fieldMessagesOf(error: unknown): Record<string, Message> {
  return problemOf(error)?.errors ?? {};
}

export function isNotFound(error: unknown): boolean {
  return error instanceof HttpErrorResponse && error.status === HttpStatusCode.NotFound;
}

function problemOf(error: unknown): ProblemDetail | null {
  const body: unknown = error instanceof HttpErrorResponse ? error.error : null;
  return typeof body === 'object' && body !== null && 'code' in body ? (body as ProblemDetail) : null;
}
