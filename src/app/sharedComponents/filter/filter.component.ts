import { Component, EventEmitter, Output, Input, ChangeDetectorRef } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { CountryService } from "../../services/countries.service";
import { debounceTime, distinctUntilChanged, switchMap } from "rxjs";
import { Country } from "../../view_models/country";

@Component({
    selector: "filter",
    standalone: true,
    imports: [ReactiveFormsModule, CommonModule],
    templateUrl: './filter.component.html'
})
export class Filter{
    @Input() selectedCountries: {code: string, name: string}[] = [];
    @Output() filter = new EventEmitter<{code: string, name: string}[]>();
    @Output() close = new EventEmitter();
    country: FormControl = new FormControl("");
    countries!: Country[];
    constructor(private countryService: CountryService, private cdr: ChangeDetectorRef){}
    ngOnInit(){
        this.getCountries();
        this.countryService.getCountries({limit: 5}).subscribe({
            next: countryData => {
                this.countries = countryData.data;
                this.cdr.detectChanges();
            },
            error: err => console.log(err)
        });
    }
    getCountries(){
        this.country.valueChanges.pipe(
            debounceTime(1500),
            distinctUntilChanged(),
            switchMap(() => {
                return this.countryService.getCountries({namePrefix: this.country.value, limit: 5});
            })
        ).subscribe({
            next: countryData => {
                this.countries = countryData.data;
                this.countries.forEach(cnt => {
                    this.selectedCountries.forEach(select => {
                        if(cnt.code == select.code) cnt.selected = true;
                    });
                });
                this.cdr.detectChanges();
            },
            error: err => console.log(err)
        });
    }
    changeArr(countryCode: string, countryName: string){
        let index = this.selectedCountries.findIndex(c => c.code == countryCode);
        if(index != -1){
            this.selectedCountries.splice(index, 1);
            console.log(this.selectedCountries.length);
            this.countries.forEach(cnt => {
                if(cnt.code == countryCode){
                    cnt.selected = false;
                }
            });
            this.cdr.detectChanges();
        }
        else{
            this.selectedCountries.push({code: countryCode, name: countryName});
            console.log(this.selectedCountries.length);
            this.countries.forEach(cnt => {
                if(cnt.code == countryCode){
                    cnt.selected = true;
                }
            });
            this.cdr.detectChanges();
        }
    }
    closeFilter(){
        this.close.emit();
    }
    filterAndClose(){
        this.filter.emit(this.selectedCountries);
    }
}