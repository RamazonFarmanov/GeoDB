import { ChangeDetectorRef, Component, EventEmitter, Input, Output } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";

@Component({
    selector: "distance-filter",
    standalone: true,
    imports: [ReactiveFormsModule],
    templateUrl: "./distanceFilter.component.html"
})
export class DistanceFilter{
    @Input() distance: number = 0;
    @Output() filter = new EventEmitter<number>();
    @Output() close = new EventEmitter();
    distanceControl!: FormControl;
    constructor(private cdr: ChangeDetectorRef){}
    ngOnChanges(){
        this.distanceControl = new FormControl(this.distance);
    }
    ngOnInit(){
        this.distanceControl.valueChanges.subscribe({
            next: () => this.cdr.detectChanges(),
            error: err => console.log(err)
        });
    }
    closeFilter(){
        this.close.emit();
    }
    filterAndClose(){
        this.filter.emit(this.distanceControl.value);
    }
}