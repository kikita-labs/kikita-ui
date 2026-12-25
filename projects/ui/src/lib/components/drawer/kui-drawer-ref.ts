import { Observable, Subject } from 'rxjs';

/**
 * An open drawer, returned by the function that {@link kuiDrawer} creates.
 *
 * It is an `Observable` that emits the result once when the drawer closes and then completes. Call
 * {@link close} to close the drawer from the place that opened it.
 */
export class KuiDrawerRef<TResult = void> extends Observable<TResult | undefined> {
  private readonly subject: Subject<TResult | undefined>;

  /** @internal Starts the closing of the surface. Set by the service. */
  _requestClose: (result?: TResult) => void = () => undefined;

  constructor() {
    const subject = new Subject<TResult | undefined>();
    super((subscriber) => subject.subscribe(subscriber));
    this.subject = subject;
  }

  /** Closes the drawer with an optional result. Does nothing when it is already closing. */
  close(result?: TResult): void {
    this._requestClose(result);
  }

  /** Observable that emits once when the drawer closes, then completes. */
  afterClosed(): Observable<TResult | undefined> {
    return this.subject.asObservable();
  }

  /** @internal Called by the container after the close animation finishes. */
  _complete(result?: TResult): void {
    this.subject.next(result);
    this.subject.complete();
  }
}
