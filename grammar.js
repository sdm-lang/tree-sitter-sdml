// =================================================================================================
//
// Project:    tree-sitter-sdml
// Author:     Simon Johnston <johntonskj@gmail.com>
// Version:    0.4.14
// Repository: https://github.com/johnstonskj/tree-sitter-sdml
// License:    Apache 2.0 (see LICENSE-APACHE) OR MIT (see LICENSE-MIT)
// Copyright:  Copyright (c) 2023 Simon Johnston
//
// =================================================================================================
//
//         ___          _____          ___
//        /  /\        /  /::\        /__/\
//       /  /:/_      /  /:/\:\      |  |::\
//      /  /:/ /\    /  /:/  \:\     |  |:|:\    ___     ___
//     /  /:/ /::\  /__/:/ \__\:|  __|__|:|\:\  /__/\   /  /\
//    /__/:/ /:/\:\ \  \:\ /  /:/ /__/::::| \:\ \  \:\ /  /:/
//    \  \:\/:/~/:/  \  \:\  /:/  \  \:\~~\__\/  \  \:\  /:/
//     \  \::/ /:/    \  \:\/:/    \  \:\         \  \:\/:/
//      \__\/ /:/      \  \::/      \  \:\         \  \::/
//        /__/:/        \__\/        \  \:\         \__\/
//        \__\/          Domain       \__\/          Language
//         Simple                      Modeling
//
// =================================================================================================

// Well-Formedness Rules
//
// WFR:absolute_uri query
//   => `query` *must* be an absolute IRI.
//
// WFR:string_not_empty query
//   => `query` *must* not be an empty or spaces-only string.
//
// WFR:unique_sequence query
//   => The sequence `query` *should* be `{unique}`.
//
// WFR:type_mismatch query expected
//   => The definition identified by `query` *must* be of kind `expected`.
//
// =================================================================================================
// Grammar source layout
//
// The grammar rules are organized, below the lexer constants, into modules that mirror SDML's
// four conceptual sub-languages, plus a `common` module of shared primitives:
//
//   grammar/constants.js    -- keywords, punctuation, operators, field names, reserved-word sets
//   grammar/helpers.js      -- small rule-building combinators (kw_rule, optional_field, etc.)
//   grammar/common.js       -- identifiers, literal values, builtin type names, comments
//   grammar/structure.js    -- modules, imports, definitions, mix-ins, members, type expressions
//   grammar/constraints.js  -- annotations, constraint sentences, terms, logical/set/math operators
//   grammar/behavior.js     -- function/method definitions (type class bodies, environments)
//   grammar/metrics.js      -- metric and metric-group definitions
//
// This is a single tree-sitter grammar (there is exactly one `grammar()` call, in this file) --
// the split above is a source-code organization only, done for maintainability and as a stepping
// stone toward a cleaner separation of the sub-languages. It has no effect on the compiled grammar,
// the parse tree shape, node/field names, or any query (highlights/tags/locals) that depends on them.
//
// IMPORTANT: `structure` is spread first into `rules` below because tree-sitter uses the *first*
// key of the `rules` object as the grammar's start rule, and that must remain `module`.
// =================================================================================================

const {
    RW_BUILTIN_TYPES, RW_DEFN_FROM, RW_GLOBAL, RW_OPERATORS_AND_QUANTIFIERS, RW_SOURCE_ENTITY,
    KW_AS, KW_DEF, KW_END, KW_EVENT, KW_FOR, KW_FROM, KW_IDENTITY, KW_IMPORT, KW_IS, KW_ON,
    KW_OPAQUE, KW_PARENT, KW_RDF_A, KW_RDF_TYPE, KW_REF, KW_SELF, KW_VERSION, KW_WITH,
    KWF_EXPLICIT_TIMEZONE, KWF_FIXED, KWF_FRACTION_DIGITS, KWF_LENGTH, KWF_MAX_EXCLUSIVE,
    KWF_MAX_INCLUSIVE, KWF_MAX_LENGTH, KWF_MIN_EXCLUSIVE, KWF_MIN_INCLUSIVE, KWF_MIN_LENGTH,
    KWF_PATTERN, KWF_TOTAL_DIGITS, KWF_TZ_OPTIONAL, KWF_TZ_PROHIBITED, KWF_TZ_REQUIRED
} = require('./grammar/constants');

const structureRules = require('./grammar/structure');
const commonRules = require('./grammar/common');
const constraintsRules = require('./grammar/constraints');
const behaviorRules = require('./grammar/behavior');
const metricsRules = require('./grammar/metrics');

module.exports = grammar({
    name: 'sdml',

    // ---------------------------------------------------------------------------------------------
    // Whitespace
    // ---------------------------------------------------------------------------------------------

    extras: $ => [
        /\s/,
        $.line_comment,
    ],

    // ---------------------------------------------------------------------------------------------
    // Reserved Word Rules
    // ---------------------------------------------------------------------------------------------

    reserved: {
        module: $ => RW_GLOBAL,
        module_version: $ => [
            ...RW_GLOBAL,
            KW_VERSION
        ],
        import_statement: $ => [
            ...RW_GLOBAL,
            KW_FROM,
            KW_IMPORT,
            KW_AS
        ],
        datatype_def: $ => [
            ...RW_GLOBAL,
            KW_OPAQUE
        ],
        dimension_def: $ => [
            ...RW_GLOBAL,
            ...RW_DEFN_FROM,
        ],
        dimension_body: $ => [
            ...RW_GLOBAL,
            ...RW_DEFN_FROM,
            ...RW_SOURCE_ENTITY,
            KW_IDENTITY,
            KW_PARENT,
            KW_REF
        ],
        entity_def: $ => [
            ...RW_GLOBAL,
            ...RW_DEFN_FROM
        ],
        entity_body: $ => [
            ...RW_GLOBAL,
            ...RW_DEFN_FROM,
            KW_IDENTITY,
            KW_REF
        ],
        enum_def: $ => [
            ...RW_GLOBAL,
            ...RW_DEFN_FROM
        ],
        event_def: $ => [
            ...RW_GLOBAL,
            ...RW_DEFN_FROM
        ],
        event_body: $ => [
            ...RW_GLOBAL,
            ...RW_DEFN_FROM,
            ...RW_SOURCE_ENTITY,
            KW_REF
        ],
        metric_group_def: $ => [
            ...RW_GLOBAL,
            ...RW_DEFN_FROM,
            KW_ON
        ],
        rdf_def: $ => [
            ...RW_GLOBAL,
            KW_RDF_A,
            KW_RDF_TYPE
        ],
        structure_def: $ => [
            ...RW_GLOBAL,
            ...RW_DEFN_FROM
        ],
        structure_body: $ => [
            ...RW_GLOBAL,
            ...RW_DEFN_FROM,
            KW_REF
        ],
        type_class_def: $ => [
            ...RW_GLOBAL,
            ...RW_DEFN_FROM
        ],
        type_class_body: $ => [
            ...RW_GLOBAL,
            ...RW_DEFN_FROM,
            KW_DEF
        ],
        union_def: $ => [
            ...RW_GLOBAL,
            ...RW_DEFN_FROM
        ],
        union_body: $ => [
            ...RW_GLOBAL,
            ...RW_DEFN_FROM,
            KW_AS
        ],
        builtin_types: $ => RW_BUILTIN_TYPES,
        length_restriction_facet: $ => [
            KWF_LENGTH,
            KWF_MAX_LENGTH,
            KWF_MIN_LENGTH,
            KWF_FIXED
        ],
        digit_restriction_facet: $ => [
            KWF_FRACTION_DIGITS,
            KWF_TOTAL_DIGITS,
            KWF_FIXED
        ],
        value_restriction_facet: $ => [
            KWF_MAX_EXCLUSIVE,
            KWF_MIN_EXCLUSIVE,
            KWF_MAX_INCLUSIVE,
            KWF_MIN_INCLUSIVE,
            KWF_FIXED
        ],
        tz_restriction_facet: $ => [
            KWF_EXPLICIT_TIMEZONE,
            KWF_TZ_REQUIRED,
            KWF_TZ_PROHIBITED,
            KWF_TZ_OPTIONAL,
            KWF_FIXED
        ],
        pattern_restriction_facet: $ => [
            KWF_PATTERN
        ],
        formal_constraint: $ => [
            ...RW_OPERATORS_AND_QUANTIFIERS,
            // environment
            KW_DEF,
            KW_WITH,
            KW_FOR,
            KW_END,
            // builtin values
            KW_SELF
        ],
        function_body: $ => [
            ...RW_OPERATORS_AND_QUANTIFIERS,
            // annotation-only body
            KW_IS,
            KW_END,
            // builtin values
            KW_SELF,
            KW_EVENT
        ]
    },

    // ---------------------------------------------------------------------------------------------
    // Inline rules don't appear in the tree or queries
    // ---------------------------------------------------------------------------------------------

    inline: $ => [
        $._actual_arguments,
        $._cardinality_inner,
        $._class_type_parameters,
        $._function_op_by_definition,
        $._function_op_composition,
        $._function_type,
        $._mixin_member_choice,
        $._mixin_member_or_sequence,
        $._predicate_sequence_member,
        $._sequence_value_constraints,
        $._type_expression,
        $._type_op_has_type,
        $._type_op_type_restriction,
        $.mixin_clause,
        $.mixin_optional_clause,
        $.rename_as_clause
    ],

    // ---------------------------------------------------------------------------------------------
    // Super-types don't appear in tree but are queryable
    // ---------------------------------------------------------------------------------------------

    supertypes: $ => [
        // not yet $.annotation,
        $.definition,
        $.inequality_relation,
        $.logical_connective,
        $.logical_quantifier,
        $.math_operator,
        $.restriction_facet,
        $.set_membership,
        $.set_operator
    ],

    // ---------------------------------------------------------------------------------------------
    // Rules, assembled from the sub-language modules described above.
    // ---------------------------------------------------------------------------------------------

    rules: {
        ...structureRules,
        ...commonRules,
        ...constraintsRules,
        ...behaviorRules,
        ...metricsRules,
    }
})
