import { ChangeDetectorRef, Component } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { AsyncPipe, CommonModule } from "@angular/common";
import { DataList } from "../../sharedComponents/dataList/dataList.component";
import { CityService } from "../../services/cities.service";
import { BehaviorSubject } from "rxjs";
import { City } from "../../view_models/city";
import { Filter } from "../../sharedComponents/filter/filter.component";
import { RequestLimiter } from "../../services/requestGuard.service";

@Component({
    selector: "country-pg",
    standalone: true,
    imports: [DataList, CommonModule, Filter, AsyncPipe],
    templateUrl: './cities.component.html'
})
export class CitiesPage {
    cities$: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);
    totalCount$: BehaviorSubject<number> = new BehaviorSubject<number>(0);
    keys: string[] = ["type", "name", "country", "region", "wikiDataId"];
    selectedCountries: { code: string, name: string }[] = [];
    countryIds: string = "";
    showFilter: boolean = false;
    constructor(private router: Router, private activatedRoute: ActivatedRoute, private cdr: ChangeDetectorRef, private cityService: CityService, private requestLimiter: RequestLimiter) { }
    ngOnInit() {
        this.getCities({});
    }
    getCities(params: { offset?: number, namePrefix?: string, countryIds?: string }) {
        this.requestLimiter.enForQueue(this.cityService.getCities(params)).subscribe({
            next: citiesData => {
                this.cities$.next(citiesData.data);
                this.totalCount$.next(citiesData.metadata.totalCount);
                this.cdr.detectChanges();
            },
            error: err => console.log(err)
        });
    }
    getFilterData(selectedCountries: { code: string, name: string }[] ) {
        if (selectedCountries != undefined) {
            this.countryIds = "";
            this.selectedCountries = selectedCountries;
            selectedCountries.forEach(c => {
                this.countryIds = this.countryIds + c.code + ",";
            });
            this.showFilter = false;
            this.refreshList({ countryIds: this.countryIds });
        }
    }
    refreshList(params: { offset?: number, namePrefix?: string, countryIds?: string }) {
        if (params.countryIds == undefined) params.countryIds = this.countryIds;
        this.getCities(params);
    }
    toDetails(city: City) {
        this.router.navigate([`${city.id}/places`], { relativeTo: this.activatedRoute });
    }
}