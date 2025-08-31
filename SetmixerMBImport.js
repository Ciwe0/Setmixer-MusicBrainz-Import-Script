// ==UserScript==
// @name         Import Setmixer releases to MusicBrainz
// @namespace    http://tampermonkey.net/
// @version      2025-08-31
// @description  Add a button on Setmixer pages to open MusicBrainz release editor with pre-filled data for the selected release
// @author       Ciwe
// @downloadURL  https://raw.github.com/Ciwe0/Setmixer-MusicBrainz-Import-Script/refs/heads/main/SetmixerMBImport.js
// @updateURL    https://raw.github.com/Ciwe0/Setmixer-MusicBrainz-Import-Script/refs/heads/main/SetmixerMBImport.js
// @match        https://listen.setmixer.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=setmixer.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';
    const targetSelector = "#root > div > div.flex.flex-1.gap-2.overflow-hidden > div:nth-child(3) > div.hidden.sm\\:block.min-\\[1200px\\]\\:hidden > div > div.relative.w-full.max-w-\\[400px\\].bg-background.flex.flex-col.h-screen.border-l.border-gray-700.max-h-\\[calc\\(100svh\\)\\].overflow-y-auto > div.flex-1.overflow-y-auto > div > div:nth-child(3) > div";
    const targetSelector2 = "#root > div > div.flex.flex-1.gap-2.overflow-hidden > div:nth-child(3) > div.hidden.min-\\[1200px\\]\\:block > div > div.flex.flex-col > div.pl-4.py-4.pt-16.flex-1 > div > div:nth-child(3) > div"
    var releaseForm; // Release data
    var editNote = ""; // Release Edit Note
    function addButton(target) {
        if (target.querySelector('.musicbrainz-btn')) return; // ✅ Prevent duplicate buttons

        const btn = document.createElement('button');
        btn.classList.add('musicbrainz-btn');
        btn.style.padding = '8px 12px';
        btn.style.margin = '10px';
        btn.style.backgroundColor = '#FFFFFF';
        btn.style.border = 'none';
        btn.style.borderRadius = '6px';
        btn.style.cursor = 'pointer';

        // Icon
        const img = document.createElement('img');
        img.src = 'https://raw.githubusercontent.com/metabrainz/design-system/master/brand/logos/MusicBrainz/SVG/MusicBrainz_logo_icon.svg';
        img.style.width = '18px';
        btn.appendChild(img);

        btn.addEventListener('click', () => {
            alert('Button clicked!');
            var Tracks = extractTitles();
            var Artist = extractArtist();
            var Location = extractLocation();
            var ReleaseDate = extractDate();
            var Title = ReleaseDate.concat(": ",Location);
            createForm(Title,Tracks,ReleaseDate);
        });

        target.appendChild(btn);
        console.log('✅ Button added');
    }

    // Observe changes in the body
    const observer = new MutationObserver(() => {
        const target = document.querySelector(targetSelector);
        const target2 = document.querySelector(targetSelector2);
        if (target) addButton(target);
        if (target2) addButton(target2);
    });

    observer.observe(document.body, { childList: true, subtree: true });

    function extractLocation(){
        var Location = document.querySelector("#root > div > div.flex.flex-1.gap-2.overflow-hidden > div:nth-child(3) > div.hidden.sm\\:block.min-\\[1200px\\]\\:hidden > div > div.relative.w-full.max-w-\\[400px\\].bg-background.flex.flex-col.h-screen.border-l.border-gray-700.max-h-\\[calc\\(100svh\\)\\].overflow-y-auto > div.flex-1.overflow-y-auto > div > div:nth-child(2) > div.text-white.flex.gap-1.text-xs > a:nth-child(2)").textContent;
        console.log(Location);
        var fullLocation = locationLookup(Location);
        return fullLocation;
    }
    function extractDate(){
        const textValue = document.querySelector("#root > div > div.flex.flex-1.gap-2.overflow-hidden > div:nth-child(3) > div.hidden.sm\\:block.min-\\[1200px\\]\\:hidden > div > div.relative.w-full.max-w-\\[400px\\].bg-background.flex.flex-col.h-screen.border-l.border-gray-700.max-h-\\[calc\\(100svh\\)\\].overflow-y-auto > div.flex-1.overflow-y-auto > div > div:nth-child(2) > div.flex.items-center.text-gray-400.gap-1 > p").textContent.trim();
        var DateofShowWrongFormat = textValue.split(",")[1];
        var MonthofShow;
        var DayofShow;
        var YearofShow = DateofShowWrongFormat.split(" ")[3];
        switch (DateofShowWrongFormat.split(" ")[2]){
            case "Jan":
                MonthofShow = "01"
                break;
            case "Feb":
                MonthofShow = "02"
                break;
            case "Mar":
                MonthofShow = "03"
                break;
            case "Apr":
                MonthofShow = "04"
                break;
            case "May":
                MonthofShow = "05"
                break;
            case "Jun":
                MonthofShow = "06"
                break;
            case "Jul":
                MonthofShow = "07"
                break;
            case "Aug":
                MonthofShow = "08"
                break;
            case "Sep":
                MonthofShow = "09"
                break;
            case "Oct":
                MonthofShow = "10"
                break;
            case "Nov":
                MonthofShow = "11"
                break;
            case "Dec":
                MonthofShow = "12"
                break;
            default:
                break;
        }
        if(DateofShowWrongFormat.split(" ")[1] <=10){
            DayofShow = "0".concat(DateofShowWrongFormat.split(" ")[1]);
        }else{
            DayofShow = DateofShowWrongFormat.split(" ")[1];
        }
        var DateofShow = YearofShow.concat("-",MonthofShow,"-", DayofShow);
        console.log("Performed:", DateofShow);
        return DateofShow;
    }
    function extractArtist(){
        var Artist = document.querySelector("#root > div > div.flex.flex-1.gap-2.overflow-hidden > div:nth-child(3) > div.hidden.sm\\:block.min-\\[1200px\\]\\:hidden > div > div.relative.w-full.max-w-\\[400px\\].bg-background.flex.flex-col.h-screen.border-l.border-gray-700.max-h-\\[calc\\(100svh\\)\\].overflow-y-auto > div.flex-1.overflow-y-auto > div > div:nth-child(2) > div.text-white.flex.gap-1.text-xs > a:nth-child(1)").textContent;
        return Artist;
    }
    function extractTitles() {
        let i = 1
        var TrackList = [];
        while(document.querySelector("#root > div > div.flex.flex-1.gap-2.overflow-hidden > div:nth-child(3) > div.hidden.sm\\:block.min-\\[1200px\\]\\:hidden > div > div.relative.w-full.max-w-\\[400px\\].bg-background.flex.flex-col.h-screen.border-l.border-gray-700.max-h-\\[calc\\(100svh\\)\\].overflow-y-auto > div.flex-1.overflow-y-auto > div > div.space-y-1.tabular-nums > div:nth-child(2) > div:nth-child(".concat(i,") > div.flex-1.overflow-hidden > div > h3"))){
            var track = document.querySelector("#root > div > div.flex.flex-1.gap-2.overflow-hidden > div:nth-child(3) > div.hidden.sm\\:block.min-\\[1200px\\]\\:hidden > div > div.relative.w-full.max-w-\\[400px\\].bg-background.flex.flex-col.h-screen.border-l.border-gray-700.max-h-\\[calc\\(100svh\\)\\].overflow-y-auto > div.flex-1.overflow-y-auto > div > div.space-y-1.tabular-nums > div:nth-child(2) > div:nth-child(".concat(i,") > div.flex-1.overflow-hidden > div > h3")).textContent;
            i++;
            var trackTitleAndLength = track.concat(",",trackLength);
            TrackList.push(track);
            console.log(TrackList);
        }
        for(let i=1;i<=TrackList.length;i++){
            var currentTrackPath = "#root > div > div.flex.flex-1.gap-2.overflow-hidden > div:nth-child(3) > div.hidden.sm\\:block.min-\\[1200px\\]\\:hidden > div > div.relative.w-full.max-w-\\[400px\\].bg-background.flex.flex-col.h-screen.border-l.border-gray-700.max-h-\\[calc\\(100svh\\)\\].overflow-y-auto > div.flex-1.overflow-y-auto > div > div.space-y-1.tabular-nums > div:nth-child(2) > div:nth-child(".concat(i,") > span");
            var nextTrackPath = "#root > div > div.flex.flex-1.gap-2.overflow-hidden > div:nth-child(3) > div.hidden.sm\\:block.min-\\[1200px\\]\\:hidden > div > div.relative.w-full.max-w-\\[400px\\].bg-background.flex.flex-col.h-screen.border-l.border-gray-700.max-h-\\[calc\\(100svh\\)\\].overflow-y-auto > div.flex-1.overflow-y-auto > div > div.space-y-1.tabular-nums > div:nth-child(2) > div:nth-child(".concat(i+1,") > span");
            var trackLength;
            if(i<TrackList.length){
                trackLength = calculateTrackLengths(currentTrackPath,nextTrackPath);
            }else{
                trackLength = calculateTrackLengths(currentTrackPath,"#root > div > div.flex.flex-1.gap-2.overflow-hidden > div:nth-child(3) > div.hidden.sm\\:block.min-\\[1200px\\]\\:hidden > div > div.relative.w-full.max-w-\\[400px\\].bg-background.flex.flex-col.h-screen.border-l.border-gray-700.max-h-\\[calc\\(100svh\\)\\].overflow-y-auto > div.flex-1.overflow-y-auto > div > div.flex.flex-col.items-center.gap-2.w-full.mb-0.mt-4 > div.flex.justify-between.text-sm.text-gray-400.w-full > div.flex.flex-col.gap-1.items-end > span")
            }

            TrackList[i-1] = TrackList[i-1] +"," + trackLength;
            console.log(TrackList);
        }
        return TrackList;
    }
    function locationLookup(Location){
        var fullLocation;
        switch(Location){
            case "Amersham Arms":
                fullLocation = Location.concat(", London, England, UK")
                return fullLocation;
            case "Backstage Kinross":
                fullLocation = "Backstage, ".concat("The Green Hotel, Kinross, Scotland, UK")
                return fullLocation;
            case "Band on the wall Copper Bar":
                fullLocation = Location.concat(", Manchester, England, UK")
                return fullLocation;
            case "Band on the wall Main Venue":
                fullLocation = Location.concat(", Manchester, England, UK")
                return fullLocation;
            case "The Pipeline":
                fullLocation = Location.concat(", Brighton, England, UK")
                return fullLocation;
            case "Strings Bar & Venue":
                fullLocation = Location.concat(", Newport, Isle of Wight, UK")
                return fullLocation;
            default:
                fullLocation = Location;
                return fullLocation;

        }
    }
    function calculateTrackLengths(currentPath,nextPath){
        var trackLength = diff(document.querySelector(currentPath).textContent,document.querySelector(nextPath).textContent);
        console.log(trackLength);
        return trackLength
    }
    function diff(start, end) {
        start = start.split(":");
        end = end.split(":");
        var startDate = new Date(0, 0, 0, start[0], start[1], start[2]);
        var endDate = new Date(0, 0, 0, end[0], end[1], end[2]);
        var diff = endDate.getTime() - startDate.getTime();
        var hours = Math.floor(diff / 1000 / 60 / 60);
        diff -= hours * 1000 * 60 * 60;
        var minutes = Math.floor(diff / 1000 / 60);
        diff -= minutes * 1000 * 60;
        var seconds = Math.floor(diff / 1000);
        // If using time pickers with 24 hours format, add the below line get exact hours
        if (hours < 0){
            hours = hours + 24;
        }
        return (hours <= 9 ? "0" : "") + hours + ":" + (minutes <= 9 ? "0" : "") + minutes + ":" + (seconds <=9 ? "0" : "") + seconds;
    }
    function createForm(Title,Tracks,ReleaseDate){
        // Create form to store release data
        releaseForm = document.createElement("form");
        releaseForm.method = "post";
        releaseForm.action = "//musicbrainz.org/release/add";
        releaseForm.acceptCharset = "UTF-8";
        releaseForm.target = "_blank";

        // Add the generic release data that does not change
        add_field("type","album");
        add_field("type","live");
        add_field("status","official");
        add_field("language","eng");
        add_field("script","latn");
        add_field("events.0.country", "XW");
        add_field("events.0.date.year",ReleaseDate.split("-")[0]);
        add_field("events.0.date.month",ReleaseDate.split("-")[1]);
        add_field("events.0.date.day",ReleaseDate.split("-")[2]);
        add_field("labels.0.mbid","157afde4-4bf5-4039-8ad2-5a15acc85176");
        add_field("packaging","none");
        add_field("barcode","none");
        add_field("mediums.0.format", "Digital Media");
        add_field("name",Title);
        add_field("artist_credit.names.0.name",extractArtist());
        for(var i =0; i<Tracks.length;i++){
            add_field("mediums.0.track." + i +".name", Tracks[i].split(",")[0]);
            add_field("mediums.0.track." + i +".length", Tracks[i].split(",")[1]);
            add_field("mediums.0.track." + i +".number", i+1);
        }
        editNote = "Imported using Ciwe's Setmixer import script (https://github.com/Ciwe0/Setmixer-MusicBrainz-Import-Script/blob/main/SetmixerMBImport.js)";
        add_field("edit_note", editNote);
        document.body.appendChild(releaseForm);
        releaseForm.submit();
    }
    function add_field (name, value) {
        var field = document.createElement("input");
        field.type = "hidden";
        field.name = name;
        field.value = value;
        releaseForm.appendChild(field);
    }


})();
