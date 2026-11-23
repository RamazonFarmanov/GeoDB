import { Injectable } from "@angular/core";
import { DateTime } from "luxon";
import { Observable, Subject, of, timer, tap, map, concatMap, filter, debounceTime } from "rxjs";

@Injectable({providedIn: "root"})
export class RequestLimiter{
    private queue$ = new Subject<() => void>();
    private lastRequest: number = 0;
    private now: number = 0;
    private limit: number = 1500;
    private fn: any;
    constructor(){
        this.processQueue();
    }
    private processQueue(){
        this.queue$.pipe(
            concatMap(fn => {
                this.now = DateTime.now().toMillis();
                let waitTime = Math.max(0, this.limit - (this.now - this.lastRequest));
                return timer(waitTime).pipe(
                    tap(() => {
                        fn();
                        this.lastRequest = DateTime.now().toMillis();
                    })
                )
            })
        ).subscribe();
    }
    public enForQueue<T>(request$: Observable<T>): Observable<T> {
        return new Observable<T>(subscriber => {
            this.queue$.next(() => {
                request$.subscribe({
                    next: val => subscriber.next(val),
                    error: err => subscriber.error(err),
                    complete: () => subscriber.complete()
                });
            });
        });
    }
}