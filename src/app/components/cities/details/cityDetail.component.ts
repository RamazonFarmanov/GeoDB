import { ChangeDetectorRef, Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { City } from "../../../view_models/city";
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from "@angular/router";
import { CityService } from "../../../services/cities.service";
import { LiveTimeComponent } from "../../../sharedComponents/time/time.component";
import { DataSharingService } from "../../../services/dataSharing.service";
import { debounceTime, switchMap, tap, filter, delay } from "rxjs";
import { RequestLimiter } from "../../../services/requestGuard.service";

@Component({
    selector: "city-detail-page",
    standalone: true,
    imports: [CommonModule, RouterLink, LiveTimeComponent, RouterOutlet],
    templateUrl: "./cityDetail.component.html"
})
export class CityDetailPage {
    cityCode: number = 0;
    city!: City;
    timeInfo!: string;
    activeTab!: number;
    constructor(private activatedRoute: ActivatedRoute, private router: Router, private cdr: ChangeDetectorRef, private cityService: CityService, private dataSharing: DataSharingService, private requestLimiter: RequestLimiter) { }
    ngOnInit(){
        this.activatedRoute.params.pipe(
            tap(params => this.cityCode = params["cityCode"]),
            switchMap(() => this.requestLimiter.enForQueue(this.cityService.getCity(this.cityCode))),
            tap(city => {
                this.city = city;
                this.cdr.detectChanges();
            }),
            switchMap(() => this.requestLimiter.enForQueue(this.cityService.getCityTime(this.cityCode))),
            tap(timeInfo => {
                this.timeInfo = timeInfo;
                this.cdr.detectChanges();
            }),
            switchMap(() => this.dataSharing.readiness$),
            filter(receivedData => receivedData.toComponent === "cityDetail" && receivedData.fromComponent === "cityPlaces"),
            delay(1500),
            tap(() => this.dataSharing.emitDataTransportation({ toComponent: "cityPlaces", fromComponent: "cityDetail", data: { latitude: this.city.latitude, longitude: this.city.longitude } }))
        ).subscribe({
            error: err => console.log(err)
        });
    }
    toNearCities(){
        this.activeTab = 1;
    }
    toPlaces(){
        this.activeTab = 2;
    }
    showOnMap(){
        const url = `https://www.google.com/maps?q=${this.city.latitude},${this.city.longitude}`;
        window.open(url, '_blank');
    }
}