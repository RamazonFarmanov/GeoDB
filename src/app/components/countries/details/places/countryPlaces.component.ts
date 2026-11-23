import { Component } from "@angular/core";
import { Country } from "../../../../view_models/country";
import { BehaviorSubject } from "rxjs";
import { PlaceService } from "../../../../services/places.service";
import { DataSharingService } from "../../../../services/dataSharing.service";
import { DataList } from "../../../../sharedComponents/dataList/dataList.component";
import { AsyncPipe } from "@angular/common";
import { RequestLimiter } from "../../../../services/requestGuard.service";

@Component({
    selector: "cities-pg",
    standalone: true,
    imports: [DataList, AsyncPipe],
    templateUrl: "./countryPlaces.component.html" 
})
export class CountryPlacesPage{
    country!: Country;
    keys: string[] = ["id", "type", "name", "region", "population"];
    places$: BehaviorSubject<any[]> = new BehaviorSubject<any>([]);
    totalCount$: BehaviorSubject<number> = new BehaviorSubject<number>(0);
    constructor(private placeService: PlaceService, private requestLimiter: RequestLimiter, private dataSharing: DataSharingService){}
    ngOnInit(){
        this.dataSharing.dataCarrier$.subscribe({
            next: message => {
                if(message.toComponent == "places"){
                    this.country = message.data.country;
                    this.places$.next(message.data.places.data);
                    this.totalCount$.next(message.data.places.metadata.totalCount);
                }
            },
            error: err => console.log(err)
        });
        this.dataSharing.emitReadiness({toComponent: "countryDetail", fromComponent: "places"});
    }
    getPlaces(params: {countryIds?: string, offset?: number, namePrefix?: string }) {
        params.countryIds = this.country.code;
        this.requestLimiter.enForQueue(this.placeService.getPlaces(params)).subscribe({
            next: places => {
                this.places$.next(places.data);
                this.totalCount$.next(places.metadata.totalCount);
            },
            error: err => console.log(err)
        });
    }
}