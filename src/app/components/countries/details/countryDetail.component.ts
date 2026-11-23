import { ChangeDetectorRef, Component } from "@angular/core";
import { ActivatedRoute, Router, RouterOutlet } from "@angular/router";
import { CommonModule } from "@angular/common";
import { CountryService } from "../../../services/countries.service";
import { Country } from "../../../view_models/country";
import { Region, RegionData } from "../../../view_models/region";
import { DataSharingService } from "../../../services/dataSharing.service";
import { CityData } from "../../../view_models/city";
import { CityService } from "../../../services/cities.service";
import { PlaceService } from "../../../services/places.service";
import { RequestLimiter } from "../../../services/requestGuard.service";
import { PlaceData } from "../../../view_models/place";
import { debounceTime, switchMap, tap, filter, delay } from "rxjs";

@Component({
    selector: "country-detail-pg",
    standalone: true,
    imports: [CommonModule, RouterOutlet],
    providers: [DataSharingService],
    templateUrl: "./countryDetail.component.html"
})
export class CountryDetailPage {
    code: string = "";
    country!: Country;
    regions!: RegionData;
    cities!: CityData;
    places!: PlaceData;
    activeTab!: number;
    constructor(private cdr: ChangeDetectorRef, private countryService: CountryService, private cityService: CityService, private placeService: PlaceService, private requestLimiter: RequestLimiter, private activatedRoute: ActivatedRoute, private router: Router, private dataSharing: DataSharingService) { }
    ngOnInit() {
        this.activatedRoute.params.pipe(
            tap(params => this.code = params["code"]),
            switchMap(() => this.requestLimiter.enForQueue(this.countryService.getCountryDetails(this.code)))
        ).subscribe({
            next: country => {
                this.country = country;
                this.cdr.detectChanges();
            }
        });
        this.activatedRoute.firstChild?.url.subscribe(url => {
            const path = url.map(segment => segment.path).join("/");
            if(path === "regions"){
                this.getRegions();
                this.activeTab = 1;
            }
            else if(path === "cities"){
                this.getCities();
                this.activeTab = 2;
            }
            else if(path === "places"){
                this.getPlaces();
                this.activeTab = 3;
            }
        });
    }
    toRegions() {
        this.activeTab = 1;
        this.router.navigate(["regions"], { relativeTo: this.activatedRoute });
        if (this.regions == undefined) this.getRegions();
    }
    getRegions(){
        this.dataSharing.readiness$.pipe(
            filter(receivedData => receivedData.toComponent === "countryDetail" && receivedData.fromComponent === "regions"),
            switchMap(() => this.requestLimiter.enForQueue(this.countryService.getCountryRegions(this.code, {})))
        ).subscribe({
            next: regionData => {
                this.regions = regionData;
                this.dataSharing.emitDataTransportation({ fromComponent: "countryDetail", toComponent: "regions", data: { country: this.country, regions: this.regions } });
                this.activeTab = 1;
            },
            error: err => console.log(err)
        });
    }
    toCities() {
        this.activeTab = 2;
        this.router.navigate(["cities"], { relativeTo: this.activatedRoute });
        if (this.cities == undefined) this.getCities();
    }
    getCities() {
        this.dataSharing.readiness$.pipe(
            filter(receivedData => receivedData.toComponent === "countryDetail" && receivedData.fromComponent === "cities"),
            switchMap(() => this.requestLimiter.enForQueue(this.cityService.getCities({countryIds: this.country.code})))
        ).subscribe({
            next: receivedData => {
                this.cities = receivedData;
                this.dataSharing.emitDataTransportation({fromComponent: "countryDetail", toComponent: "cities", data: {country: this.country, cities: this.cities}});
                this.activeTab = 2;
            },
            error: err => console.log(err)
        });
    }
    toPlaces() {
        this.activeTab = 3;
        this.router.navigate(["places"], { relativeTo: this.activatedRoute });
        if (this.places == undefined) this.getPlaces();
    }
    getPlaces(){
        this.dataSharing.readiness$.pipe(
            filter(receivedData => receivedData.toComponent === "countryDetail" && receivedData.fromComponent === "places"),
            switchMap(() => this.requestLimiter.enForQueue(this.placeService.getPlaces({ countryIds: this.country.code })))
        ).subscribe({
            next: receivedData => {
                this.places = receivedData;
                this.dataSharing.emitDataTransportation({fromComponent: "countryDetail", toComponent: "places", data: { country: this.country, places: this.places }});
                this.activeTab = 3;
            },
            error: err => console.log(err)
        });
    }
    getCurrCodes(currencyCodes?: []): string {
        let currStr: string = "";
        if (currencyCodes != undefined) {
            currencyCodes.forEach(code => {
                currStr = currStr + code + " ";
            });
        }
        return currStr;
    }
}