import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from "./components/header/header.component";
import { Footer } from './components/footer/footer.component';


@Component({
    selector: "app",
    standalone: true,
    imports: [Header, RouterOutlet, Footer],
    templateUrl: "./app.html"
})
export class App{}