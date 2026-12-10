// =================================================================================================
// Structure sub-language
//
// Modules, imports, the top-level `definition` dispatcher, mix-ins, and every data/type-shape
// definition: datatype, dimension, entity, enum, event, property, rdf, structure, type class,
// union, and their members. Split across three files to stay under the project's file-size
// guideline:
//
//   structure_module.js       -- module, module_version, module_body, imports
//   structure_definitions.js  -- the `definition` dispatcher, from/mixin clauses, and every
//                                 top-level definition kind (including datatype facets)
//   structure_members.js      -- member, type expressions, cardinality, and variants
// =================================================================================================

module.exports = {
    ...require('./structure_module'),
    ...require('./structure_definitions'),
    ...require('./structure_members'),
};
