class Place{
    constructor(
        public id: number,
        public wikiDataId: string,
        public type: string,
        public name: string,
        public country: string,
        public countryCode: string,
        public region: string,
        public regionCode: string,
        public regionWdId: string,
        public latitude: number,
        public longitude: number,
        public population: number
    ){}
}
class PlaceData{
    constructor(
        public links: any[],
        public data: Place[],
        public metadata: any
    ){}
}

export{ Place, PlaceData };