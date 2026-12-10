// =================================================================================================
// Structure sub-language ❱ Modules & Imports
// =================================================================================================

const {
    F_BASE, F_BODY, F_NAME, F_RENAME, F_SEGMENT, F_VERSION_INFO, F_VERSION_URI, KW_AS, KW_FROM,
    KW_IMPORT, KW_MODULE, KW_VERSION, P_PATH_SEP
} = require('./constants');
const {
    is_block, kw_rule, optional_field, sequence_of
} = require('./helpers');

module.exports = {
    module: $ => kw_rule(
        KW_MODULE,
        seq(
            field(F_NAME, $.identifier),
            //
            // WFR:absolute_uri: `base: (iri)`
            //
            optional_field(F_BASE, $.iri),
            optional(
                reserved('module_version', $.module_version)
            ),
            field(F_BODY, $.module_body)
        )
    ),

    module_version: $ => kw_rule(
        KW_VERSION,
        seq(
            //
            // TODO: rename `version_info` to `label`
            //
            // WFR:string_not_empty `version_info: (quoted_string)`
            //
            optional_field(F_VERSION_INFO, $.quoted_string),
            //
            // TODO: rename `version_info` to `base`
            //
            // WFR:absolute_uri `base: (version_iri)`
            //
            field(F_VERSION_URI, $.iri)
        )
    ),

    module_body: $ => is_block(
        seq(
            repeat($.import_statement),
            repeat($.annotation),
            repeat($.definition)
        )
    ),

    import_statement: $ => seq(
        optional(
            $.import_from_clause,
        ),
        KW_IMPORT,
        choice(
            $.single_import,
            //
            // WFR:unique_sequence .
            //
            sequence_of(repeat1($.single_import))
        )
    ),

    import_from_clause: $ => kw_rule(
        KW_FROM,
        choice(
            $.module_path_absolute,
            $.module_path_relative,
        )
    ),

    module_path_absolute: $ => seq(
        P_PATH_SEP,
        optional($.module_path_relative)
    ),

    module_path_relative: $ => seq(
        field(F_SEGMENT, $.identifier),
        repeat(
            seq(
                P_PATH_SEP,
                field(F_SEGMENT, $.identifier)
            )
        )
    ),

    single_import: $ => seq(
        choice(
            $.member_import,
            $.module_import
        ),
        optional($.rename_as_clause)
    ),

    rename_as_clause: $ => kw_rule(
        KW_AS,
        field(F_RENAME, $.identifier)
    ),

    member_import: $ => seq(
        //
        // WFR: `member: (identifier)` must be the name of a definition within the module
        //      identified by `module: (identifier)`.
        //
        field(F_NAME, $.qualified_identifier),
    ),

    module_import: $ => seq(
        field(F_NAME, $.identifier),
        optional_field(F_VERSION_URI, $.iri),
    ),
};
