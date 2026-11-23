import { ChangeDetectorRef, Component } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { AsyncPipe } from "@angular/common";
import { DataList } from "../../sharedComponents/dataList/dataList.component";
import { CountryService } from "../../services/countries.service";
import { Country } from "../../view_models/country";
import { BehaviorSubject } from "rxjs";
import { RequestLimiter } from "../../services/requestGuard.service";

@Component({
    selector: "country-pg",
    standalone: true,
    imports: [DataList, AsyncPipe],
    templateUrl: './countries.component.html'
})
export class CountriesPage {
    countries$: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);
    totalCount$: BehaviorSubject<number> = new BehaviorSubject<number>(0);
    keys: string[] = ["code", "name", "currencyCodes", "wikiDataId"];
    constructor(private router: Router, private activatedRoute: ActivatedRoute, private cdr: ChangeDetectorRef, private countryService: CountryService, private requestLimiter: RequestLimiter) { }
    ngOnInit() {
        this.getCountries({});
    }
    getCountries(params: {offset?: number, namePrefix?: string}) {
        this.requestLimiter.enForQueue(this.countryService.getCountries(params)).subscribe({
            next: countriesData => {
                this.countries$.next(countriesData.data);
                this.totalCount$.next(countriesData.metadata.totalCount);
                this.cdr.detectChanges();
            },
            error: err => console.log(err)
        });
    }
    toDetails(country: Country){
        this.router.navigate([country.code, "regions"], { relativeTo: this.activatedRoute });
    }
}