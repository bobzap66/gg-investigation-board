export const MODULE_ID = "gg-investigation-board";
export const ROOT = "modules/" + MODULE_ID + "/";
export const SCHEMA = 1;
export const FLAG = "record";
export const KINDS = Object.freeze({case:"case",draft:"draft",snapshot:"snapshot"});
export const PLACE = "placement";
export const LEVEL = Object.freeze({none:0,limited:1,observer:2,owner:3,inherit:-1});
