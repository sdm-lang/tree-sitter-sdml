// =================================================================================================
// Metrics sub-language
//
// Metric and metric-group definitions that bind calculations to events, plus dimension
// definitions -- the breakdown axes those metrics get aggregated over.
// =================================================================================================

const {
    F_BODY, F_EVENT, F_FROM, F_IDENTITY, F_NAME, F_PARENT, F_REFERENT, KW_DIMENSION, KW_GROUP,
    KW_METRIC, KW_ON, KW_PARENT, KW_REF
} = require('./constants');
const {
    definition_with, is_body_with_annotations, kw_field, kw_rule, optional_field,
    sequence_of_many1
} = require('./helpers');

module.exports = {
    metric_def: $ => kw_rule(
        KW_METRIC,
        $.function_def
    ),

    // -----------------------------------------------------------------------------------------
    // Top-Level Definitions ❱ Metric Group
    // -----------------------------------------------------------------------------------------

    metric_group_def: $ => definition_with(
        $,
        seq(KW_METRIC, KW_GROUP),
        seq(
            $.metric_event_binding,
            optional_field(F_FROM, $.from_definition_clause)
        ),
        optional($.metric_group_body)
    ),

    metric_event_binding: $ => seq(
        KW_ON,
        //
        // WFR:type_mismatch `.` `event`
        //
        choice(
            field(F_EVENT, $.identifier_reference),
            seq(
                sequence_of_many1(
                    field(F_EVENT, $.identifier_reference)
                )
            )
        )
    ),

    metric_group_body: $ => is_body_with_annotations(
        $,
        repeat(
            choice(
                $.metric_def,
                $.metric_ref
            )
        )
    ),

    metric_ref: $ => seq(
        //
        // WFR:type_mismatch `referent: (_)` `metric`
        //
        kw_field(KW_REF, F_REFERENT, $.identifier_reference),
        optional_field(F_BODY, $.function_body),
    ),

    // -----------------------------------------------------------------------------------------
    // Metrics sub-language ❱ Dimension
    //
    // Moved from the structure sub-language: dimensions describe the breakdown axes that
    // metrics (see above) are aggregated over, so they live with metrics conceptually even
    // though `dimension_body` shares `source_entity` with `event_body` (still in `structure`).
    // -----------------------------------------------------------------------------------------

    dimension_def: $ => definition_with(
        $,
        KW_DIMENSION,
        optional_field(F_FROM, $.from_definition_clause),
        reserved('dimension_body', $.dimension_body)
    ),

    dimension_body: $ => is_body_with_annotations($,
        seq(
            field(
                F_IDENTITY,
                choice(
                    $.source_entity,
                    $.entity_identity
                )
            ),
            repeat($.dimension_parent),
            repeat($.member)
        )
    ),

    dimension_parent: $ => kw_rule(
        KW_PARENT,
        seq(
            field(F_NAME, $.identifier),
            $._type_op_has_type,
            //
            // WFR:type_mismatch `parent: (_)` `dimension`
            //
            field(F_PARENT, $.identifier_reference),
            optional_field(F_BODY, $.annotation_only_body)
        )
    ),
};
