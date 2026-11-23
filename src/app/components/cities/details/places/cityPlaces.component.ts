import { ChangeDetectorRef, Component } from "@angular/core";
import { AsyncPipe, CommonModule } from "@angular/common";
import { BehaviorSubject, debounceTime, filter, Observable, switchMap, tap } from "rxjs";
import { DataSharingService } from "../../../../services/dataSharing.service";
import { PlaceService } from "../../../../services/places.service";
import { DataList } from "../../../../sharedComponents/dataList/dataList.component";
import { DistanceFilter } from "../../../../sharedComponents/distanceFilter/distanceFilter.component";
import { Place, PlaceData } from "../../../../view_models/place";
import { RequestLimiter } from "../../../../services/requestGuard.service";

@Component({
    selector: "city-places",
    standalone: true,
    imports: [DataList, AsyncPipe, CommonModule, DistanceFilter],
    templateUrl: "./cityPlaces.component.html"
})
export class CityPlaces {
    requestParams = {
        offset: 0,
        namePrefix: "",
        location: "",
        radius: 20,
        distanceUnit: "KM"
    }
    showFilter: boolean = false;
    places$: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);
    totalCount$: BehaviorSubject<number> = new BehaviorSubject<number>(0);
    keys: string[] = ["type", "name", "population"];
    constructor(private cdr: ChangeDetectorRef, private dataSharing: DataSharingService, private placesService: PlaceService, private requestLimiter: RequestLimiter) { }
    ngOnInit() {
        this.dataSharing.dataCarrier$.pipe(
            filter(receivedData => receivedData.toComponent === "cityPlaces" && receivedData.fromComponent === "cityDetail"),
            tap(receivedData => {
                if (receivedData.data.latitude >= 0) this.requestParams.location = this.requestParams.location + "+" + receivedData.data.latitude;
                else this.requestParams.location += receivedData.data.latitude;
                if (receivedData.data.longitude >= 0) this.requestParams.location = this.requestParams.location + "+" + receivedData.data.longitude;
                else this.requestParams.location += receivedData.data.longitude;
            }),
            switchMap(() => this.requestLimiter.enForQueue(this.placesService.getPlaces(this.requestParams)))
        ).subscribe({
            next: receivedData => {
                this.places$.next(receivedData.data);
                this.totalCount$.next(receivedData.metadata.totalCount);
            },
            error: err => console.log(err)
        });
        this.dataSharing.emitReadiness({ toComponent: "cityDetail", fromComponent: "cityPlaces" });
    }
    getPlaces(params?: {offset: number, namePrefix: string}){
        if(params !== undefined){
            this.requestParams.offset = params.offset;
            this.requestParams.namePrefix = params.namePrefix;
        }
        this.requestLimiter.enForQueue(this.placesService.getPlaces(this.requestParams)).subscribe({
            next: receivedData => {
                this.places$.next(receivedData.data);
                this.totalCount$.next(receivedData.metadata.totalCount);
            }
        });
    }
    getFilterData(radius: number) {
        this.requestParams.radius = radius;
        this.showFilter = false;
        this.getPlaces();
    }
    toDetails(place: Place) {
        const url = `https://www.google.com/maps?q=${place.latitude},${place.longitude}`;
        window.open(url, '_blank');
    }
}