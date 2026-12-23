#[path = "../../../../examples/form/a_check_that_waits.rs"]
mod a_check_that_waits;
#[path = "../../../../examples/form/a_dynamic_list.rs"]
mod a_dynamic_list;
#[path = "../../../../examples/form/rules_across_fields.rs"]
mod rules_across_fields;
#[path = "../../../../examples/form/server_errors.rs"]
mod server_errors;
#[path = "../../../../examples/form/validate_and_submit.rs"]
mod validate_and_submit;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "FormState",
            note: "An Entity the app creates with FormState::new(). Fields are keyed by a Copy enum of your own.",
            rows: &[
                api(
                    "field",
                    &["FormField<K>"],
                    None,
                    "Adds a field. Checks and focus follow the order.",
                ),
                api(
                    "add_field",
                    &["FormField<K>"],
                    None,
                    "Adds a field to a form on screen.",
                ),
                api(
                    "add_field_before",
                    &["K", "FormField<K>"],
                    None,
                    "Adds a field before another.",
                ),
                api(
                    "remove_field",
                    &["K"],
                    None,
                    "Removes a field.",
                ),
                api(
                    "on_submit",
                    &["Fn(FormValues<K>, ..) -> Task<Result<(), SubmitError<K>>>"],
                    None,
                    "Runs when every field is valid.",
                ),
                api(
                    "validate",
                    &["Fn(&FormValues<K>) -> Vec<(K, SharedString)>"],
                    None,
                    "Checks across fields.",
                ),
                api(
                    "validate_delay",
                    &["Duration"],
                    Some("300ms"),
                    "Wait before an async check.",
                ),
                api(
                    "set_value",
                    &["K", "impl Into<FieldValue>"],
                    None,
                    "Reports the value of a control the app owns.",
                ),
                api(
                    "value, values",
                    &["K"],
                    None,
                    "Reads one value or all.",
                ),
                api(
                    "blur",
                    &["K"],
                    None,
                    "A control the app owns lost focus.",
                ),
                api(
                    "set_field_error, set_form_error",
                    &["Option<SharedString>"],
                    None,
                    "Shows a message.",
                ),
                api(
                    "form_error",
                    &[],
                    None,
                    "The message for the whole form, if any.",
                ),
                api(
                    "submit_count",
                    &[],
                    None,
                    "How many times a submit was tried.",
                ),
                api(
                    "error",
                    &["K"],
                    None,
                    "The message showing under a field.",
                ),
                api(
                    "errors",
                    &[],
                    None,
                    "Every field showing an error, with its label.",
                ),
                api(
                    "submit, reset",
                    &[],
                    None,
                    "Sends the form, or returns it to its first values.",
                ),
                api(
                    "is_submitting, is_dirty, is_checking",
                    &[],
                    None,
                    "State of the form and of an async check.",
                ),
                api(
                    "focus_field",
                    &["K"],
                    None,
                    "Moves focus to a field.",
                ),
            ],
        },
        ApiPart {
            name: "FormField",
            note: "FormField::text or number (key, &state), or value(key, initial) for a control the app owns.",
            rows: &[
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Name in the error summary.",
                ),
                api(
                    "required",
                    &["bool"],
                    Some("false"),
                    "Empty text, no number, false and an empty list fail.",
                ),
                api(
                    "min_length, max_length",
                    &["usize"],
                    None,
                    "Characters or items.",
                ),
                api(
                    "min, max",
                    &["impl Into<Bound>"],
                    None,
                    "A number, or text such as an ISO date.",
                ),
                api(
                    "pattern",
                    &["Fn(&str) -> bool"],
                    None,
                    "A check of the text.",
                ),
                api(
                    "email",
                    &["bool"],
                    Some("false"),
                    "Checks an email address.",
                ),
                api(
                    "mask",
                    &["&MaskDefinition"],
                    None,
                    "Uses the check of a mask.",
                ),
                api(
                    "message",
                    &["Rule", "impl Into<SharedString>"],
                    None,
                    "Replaces the message of a rule.",
                ),
                api(
                    "validate",
                    &["Fn(&FieldValue, &FormValues<K>) -> Option<SharedString>"],
                    None,
                    "Your own check.",
                ),
                api(
                    "validate_async",
                    &["Fn(..) -> Task<Option<SharedString>>"],
                    None,
                    "A check that waits.",
                ),
                api(
                    "initial",
                    &["impl Into<FieldValue>"],
                    None,
                    "First value, restored by reset.",
                ),
                api(
                    "focus",
                    &["&FocusHandle"],
                    None,
                    "What takes focus for a control the app owns.",
                ),
            ],
        },
        ApiPart {
            name: "Form",
            note: "Form::new(id, &state), the column of fields with the summary of errors. There is no Scope or List.",
            rows: &[
                api(
                    "child",
                    &["impl IntoElement"],
                    None,
                    "A control, a part or anything else.",
                ),
            ],
        },
        ApiPart {
            name: "Parts",
            note: "Input, InputEmail, InputMask, InputNumber, InputOtp, InputPassword, InputSearch, InputTel, InputTextArea and InputUrl take .bind(&state, key).",
            rows: &[
                api(
                    "FieldError::new",
                    &["&Entity<FormState<K>>", "K"],
                    None,
                    "The message under a control the app owns.",
                ),
                api(
                    "FormReset::new",
                    &["id", "&Entity<FormState<K>>"],
                    None,
                    "Returns every field to its first value. label(..) renames it.",
                ),
                api(
                    "FormSubmit::new",
                    &["id", "&Entity<FormState<K>>"],
                    None,
                    "The primary button, with a spinner while sending. label(..) renames it.",
                ),
                api(
                    "SubmitError::new",
                    &["field(key, message)", "form(message)"],
                    None,
                    "What on_submit returns when the server refuses.",
                ),
            ],
        },
    ],
    donts: &[
        "Disable submit until the form is valid; people cannot learn what is wrong.",
    ],
    dos: &[
        "Put the submit button last and keep one primary action.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/form/validate_and_submit.rs"),
            text: "Errors show on blur after a change and on submit. Three or more get a summary.",
            title: "Validate and submit",
            tsx: include_str!("../../../../examples/form/validate_and_submit.tsx"),
            view: validate_and_submit::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/form/rules_across_fields.rs"),
            text: "Compare two fields in one check.",
            title: "Rules across fields",
            tsx: include_str!("../../../../examples/form/rules_across_fields.tsx"),
            view: rules_across_fields::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/form/a_check_that_waits.rs"),
            text: "Ask the server while the person types.",
            title: "A check that waits",
            tsx: include_str!("../../../../examples/form/a_check_that_waits.tsx"),
            view: a_check_that_waits::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/form/server_errors.rs"),
            text: "Show what the server refused on the field and on the form.",
            title: "Server errors",
            tsx: include_str!("../../../../examples/form/server_errors.tsx"),
            view: server_errors::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/form/a_dynamic_list.rs"),
            text: "Add and remove fields, one group for each item.",
            title: "A dynamic list",
            tsx: include_str!("../../../../examples/form/a_dynamic_list.tsx"),
            view: a_dynamic_list::example,
        },
    ],
    instead: &[
        ("Field", "The texts around one control."),
        ("Input", "A single field that needs no form."),
    ],
    keyboard: &[
        key(&["Enter"], "In a single-line field: sends the form."),
        key(&["Tab"], "Moves between the fields and buttons."),
    ],
    mouse: &[],
    name: "form",
    playground: None,
    summary: "Fields with rules, errors, a summary and submit, without a wrapper around each field.",
};
