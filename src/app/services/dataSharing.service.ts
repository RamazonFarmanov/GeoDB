import { Injectable } from "@angular/core";
import { BehaviorSubject, Observable } from "rxjs";

@Injectable({providedIn: "root"})
export class DataSharingService{
    private readiness: BehaviorSubject<ReadinessMessage> = new BehaviorSubject<ReadinessMessage>({toComponent: "", fromComponent: ""});
    private dataCarrier: BehaviorSubject<TransportedData> = new BehaviorSubject<TransportedData>({toComponent: "", fromComponent: ""});
    public readiness$: Observable<ReadinessMessage> = this.readiness.asObservable();
    public dataCarrier$: Observable<TransportedData> = this.dataCarrier.asObservable();
    emitReadiness(params: ReadinessMessage){
        this.readiness.next(params);
    }
    emitDataTransportation(params: TransportedData){
        this.dataCarrier.next(params);
    }
}
interface ReadinessMessage{
    toComponent: string;
    fromComponent: string;
}
interface TransportedData extends ReadinessMessage{
    data?: any;
}