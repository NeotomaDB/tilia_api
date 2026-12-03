'use strict'
// Which ts.* functions may be called through POST /update/write.
//
// Until now the route would call any ts.* function the database had, about 200 of
// them, including ts.deletesite, ts.deletetaxon, ts.combinecontacts and
// ts.insertsteward (which creates a steward account). Only the functions Tilia
// Desktop actually calls are open now. See docs/SESSIONUUID_TILIA_CHANGES.md, section 3.
//
// Inserts are allowed by pattern: Desktop builds many of them dynamically, so a
// fixed list would go stale the first time a function is added.
const INSERT_PATTERN = /^insert[a-z0-9_]+$/

// Inserts that must never be reachable from the upload route.
const INSERT_DENY = new Set([
  'insertsteward' // creates a steward login (username + plaintext password) and rights
])

// Updates and deletes are an explicit list: every update*/delete* function that the
// Tilia Desktop source calls through its write classes (UpdateData / DeleteData, the
// ones that POST to update/write; TINeotoma.cpp builds the method as "ts." + name).
// A name that only appears in Desktop's function-availability table
// (TINtmWeb.cpp, `func[L"DeleteSite"] = false;`) or in a status-bar text is NOT a
// call and is not listed: ts.deletesite, ts.deletecollectionunit, ts.deletesample and
// ts.deletedataset are in that group. Names that are not in a given database simply
// fail the pg_proc check later. To let a new client call another function, add it here
// on purpose. Re-derived 2026-12-03 (the first version of this list missed 47 names).
const DESKTOP_EDITS = new Set([
  'deleteanalysisunit',
  'deletechroncontrol',
  'deletechronology',
  'deletecollectors',
  'deletedata',
  'deletedataprocessor',
  'deletedatasetpi',
  'deletedatasetpublication',
  'deletedatasettaxonnotes',
  'deletedatasetvariable',
  'deleteecolgroup',
  'deleteeventpublication',
  'deletegeochron',
  'deletegeochroncontrol',
  'deletegeochronpublication',
  'deletepublicationauthor',
  'deletepublicationeditor',
  'deletepublicationtranslator',
  'deleterelativeagepublication',
  'deleterepositoryspecimen',
  'deletesampleanalysisunit',
  'deletesampleanalysts',
  'deletesamplekeyword',
  'deletesynonymy',
  'deletetaxon',
  'deletevariablebyvariableid',
  'deletevariablesbytaxonid',
  'updateaggregatechronagebounds',
  'updateanalysisunitdepth',
  'updateanalysisunitname',
  'updateanalysisunitthickness',
  'updatechroncontrolage',
  'updatechroncontrolagebasis',
  'updatechroncontrolageolder',
  'updatechroncontrolagetype',
  'updatechroncontrolageyounger',
  'updatechroncontrolanalysisunit',
  'updatechroncontroldepththickness',
  'updatechroncontrolevent',
  'updatechroncontrolnotes',
  'updatechroncontroltype',
  'updatechronology',
  'updatecollectionunit',
  'updatecontact',
  'updatecontactaliasid',
  'updatedata',
  'updatedatasetname',
  'updatedatasetnotes',
  'updatedatasetpubprimary',
  'updatedatasetrepositorynotes',
  'updatedatasettaxonnotes',
  'updatedatasettype',
  'updatedatasetvariable',
  'updatedatavariable',
  'updatedatavariableid',
  'updatedepenvthigherid',
  'updateepddataset',
  'updateevent',
  'updategeochron',
  'updategeochronanalysisunit',
  'updategeochrondatasetpubs',
  'updateissurfacesample',
  'updatelakeparam',
  'updatepublication',
  'updatepublicationauthor',
  'updatepublicationeditor',
  'updatepublicationtranslator',
  'updateradiocarbon',
  'updaterelativeage',
  'updatesampleage',
  'updatesampleanalysisunit',
  'updatesamplename',
  'updatesite',
  'updatesitegeopol',
  'updatesitegeopoldelete',
  'updatesitegeopolinsert',
  'updatesitelatlon',
  'updatespecimendate',
  'updatespecimendatetaxonid',
  'updatespecimennisp',
  'updatespecimennotes',
  'updatespecimennumber',
  'updatesynonymtypeid',
  'updatesynonymy',
  'updatetaphonomicsystemnotes',
  'updatetaxonauthor',
  'updatetaxoncode',
  'updatetaxonextinct',
  'updatetaxonhighertaxonid',
  'updatetaxonhighertaxonidtonull',
  'updatetaxonname',
  'updatetaxonnotes',
  'updatetaxonpublicationid',
  'updatetaxonvalidation',
  'updatetaxonvalidity',
  'updatevariabletaxonid'
])

/**
 * Is this ts function (name without the schema) callable from the write route?
 * @param {string} name A lower-case function name, e.g. 'insertsite'.
 * @returns {boolean}
 */
function isAllowedWriteFunction (name) {
  if (typeof name !== 'string') return false
  if (INSERT_DENY.has(name)) return false
  return INSERT_PATTERN.test(name) || DESKTOP_EDITS.has(name)
}

module.exports = { isAllowedWriteFunction, DESKTOP_EDITS, INSERT_DENY }
