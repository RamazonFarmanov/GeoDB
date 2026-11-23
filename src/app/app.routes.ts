import { Routes } from '@angular/router';
import { HomePage } from './components/home/home.component';
import { CountriesPage } from './components/countries/countries.component';
import { CountryDetailPage } from './components/countries/details/countryDetail.component';
import { RegionsPage } from './components/countries/details/regions/regions.component';
import { CountryCitiesPage } from './components/countries/details/cities/countryCities.component';
import { CountryPlacesPage } from './components/countries/details/places/countryPlaces.component';
import { CitiesPage } from './components/cities/cities.component';
import { RegionDetails } from './components/countries/details/regions/details/regionDetail.component';
import { DivisionsPage } from './components/countries/details/regions/details/divisions/divisions.component';
import { RegionCities } from './components/countries/details/regions/details/cities/regionCities.component';
import { CityDetailPage } from './components/cities/details/cityDetail.component';
import { CityPlaces } from './components/cities/details/places/cityPlaces.component';
import { NearCities } from './components/cities/details/nearCities/nearCities.component';

const countryRoutes: Routes = [
    {path: "regions", component: RegionsPage},
    {path: "cities", component: CountryCitiesPage},
    {path: "places", component: CountryPlacesPage}
];
const regionRoutes: Routes = [
    {path: "divisions", component: DivisionsPage},
    {path: "cities", component: RegionCities}
];
const cityRoutes: Routes = [
    {path: "places", component: CityPlaces},
    {path: "nearCities", component: NearCities}
];
export const routes: Routes = [
    {path: "", component: HomePage},
    {path: "countries", component: CountriesPage},
    {path: "countries/:code", children: countryRoutes, component: CountryDetailPage},
    {path: "countries/:code/regions/:regionCode", children: regionRoutes, component: RegionDetails},
    {path: "cities", component: CitiesPage},
    {path: "cities/:cityCode", children: cityRoutes, component: CityDetailPage}
];
