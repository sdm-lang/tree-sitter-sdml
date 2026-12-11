#!/usr/bin/env bash

E_INVARG=1
E_PREREQ=2
E_VERNUM=3
E_GITCMD=4
E_PUBBND=5

PUBLISHED=
NEW_VERSION=

function fatal() {
    local exit_code="$1"
    local error_code="$2"
    shift 2
    local error_message="$*"

    if [[ ${error_code} -eq 0 ]]; then
        echo "Error: ${error_message}."
    else
        echo "Error: ${error_message} (error code: ${error_code})."
    fi
    exit ${exit_code}
}

function fetch_latest_crate_version() {
    PUBLISHED="$(cargo search tree-sitter-sdml 2>/dev/null | head -n 1 | cut -d' ' -f 3 | sed s/\"//g)"
    local last_status=$?
    if [[ ${last_status} -ne 0 ]]; then
        fatal ${E_PREREQ} ${last_status} "call to cargo to determine current latest published crate failed"
    fi
}

function calculate_new_version() {
    local version_hint="$1"

    local -a published_parts
    IFS='.' read -r -a published_parts <<< "${PUBLISHED}"
    local part_count="${#published_parts[@]}"

    # CASE: explicitly increment the patch number only.
    if [[ "${version_hint}" == "" || "${version_hint}" == "patch" && ${part_count} -eq 3 ]]; then 
        published_parts[2]="$((published_parts[2] + 1))"
    # CASE: explicitly increment the minor number only.
     elif [[ "${version_hint}" == "minor" && ${part_count} -ge 2 ]]; then 
        published_parts[1]="$((published_parts[1] + 1))"
        published_parts[2]="0"
    # CASE: explicitly increment the major number only.
     elif [[ "${version_hint}" == "major" ]]; then 
        published_parts[0]="$((published_parts[0] + 1))"
        published_parts[1]="0"
        published_parts[2]="0"
    # CASE: explicitly add a pre-release identifier, and optional build identifier.
     elif [[ "${version_hint}" =~ ^-((0|[1-9][0-9]*|[0-9]*[a-zA-Z-][0-9a-zA-Z-]*)(\.(0|[1-9][0-9]*|[0-9]*[a-zA-Z-][0-9a-zA-Z-]*))*)(\+([0-9a-zA-Z-]+(\.[0-9a-zA-Z-]+)*))?$ ]]; then
        published_parts[2]="${published_parts[2]}${version_hint}"
    # CASE: explicitly add a build identifier.
     elif [[ "${version_hint}" =~ ^\+([0-9a-zA-Z-]+(\.[0-9a-zA-Z-]+)*)$ ]]; then
        published_parts[2]="${published_parts[2]}${version_hint}"
    # CASE: explicitly set the version number/identifier.
     elif [[ "${version_hint}" =~ ^((0|[1-9][0-9]*)\.)?((0|[1-9][0-9]*)\.)?(0|[1-9][0-9]*)(-((0|[1-9][0-9]*|[0-9]*[a-zA-Z-][0-9a-zA-Z-]*)(\.(0|[1-9][0-9]*|[0-9]*[a-zA-Z-][0-9a-zA-Z-]*))*))?(\+([0-9a-zA-Z-]+(\.[0-9a-zA-Z-]+)*))?$ ]]; then
        local hint_no_label="${version_hint%%-*}"
        local -a hint_parts
        IFS='.' read -r -a hint_parts <<< "${hint_no_label}"
        local part_count="${#hint_parts[@]}"

        case "${#hint_parts[@]}" in
            1)
                # CASE patch number, with or without labels
                published_parts[2]="${version_hint}"
                ;;
            2)
                # CASE minor and patch number, with or without labels
                published_parts[1]="${hint_parts[0]}"
                hint_parts=("${hint_parts[@]:1}")
                published_parts[2]=$(IFS='.' ; echo "${hint_parts[*]}")
                ;;
            3)
                # CASE major, minor and patch number, with or without labels
                published_parts=("${hint_parts[@]}")
                ;;
            *)
        esac
        # 
    else
        echo "Error: invalid argument '${version_hint}'"
        echo "└─  try running '${0} --help"
        exit ${E_INVARG}
    fi
    NEW_VERSION=$(IFS='.' ; echo "${published_parts[*]}")
}

function ensure_tooling() {
    if ! command -v mise >>release.log 2>&1; then
        fatal ${E_PREREQ} $? "mise is not installed, required to setup tool environment"
    elif ! mise install >>release.log 2>&1; then
        fatal ${E_PREREQ} $? "mise failed to install one or more required tools"
    fi
}

function ensure_grammar_builds() {
    if ! make test_grammar >>release.log 2>&1; then
        fatal ${E_PREREQ} $? "grammar build/test failed"
    fi
}

function ensure_rust_binding_builds() {
    if ! make test_rust >>release.log 2>&1; then
        fatal ${E_PREREQ} $? "Rust binding, including core library, build/test failed"
    fi
}

function ensure_changes_listed() {
    if ! grep -qE "^## Version ${NEW_VERSION}" CHANGES.md ; then
        fatal ${E_PREREQ} $? "Didn't find a version heading in CHANGES.md for ${NEW_VERSION}"
    fi
}

function git_add() {
    local file_name="${1}"
    if ! git add "${file_name}" >>release.log 2>&1; then 
        fatal ${E_GITCMD} $? "git could not stage file '${file_name}'"
    fi
}

function update_version_numbers() {
    if toml set Cargo.toml "package.version" "${NEW_VERSION}" > Cargo.toml-new; then
        cp Cargo.toml-new Cargo.toml
        rm Cargo.toml-new
        git_add Cargo.toml
        echo "├─ updated Cargo.toml version and staged"
    else
        fatal ${E_VERNUM} $? "could not update Cargo.toml version number"
    fi
   
    if toml set pyproject.toml "project.version" "${NEW_VERSION}" > pyproject.toml-new; then
        cp pyproject.toml-new pyproject.toml
        rm pyproject.toml-new
        git_add pyproject.toml
        echo "├─ updated pyproject.toml version"
     else
        fatal ${E_VERNUM} $? "could not update pyproject.toml version number and staged"
    fi
  
    if jq ".version = \"${NEW_VERSION}\"" package.json > package.json-new; then
        cp package.json-new package.json
        rm package.json-new
        git_add package.json
        echo "├─ updated package.json version"
     else
        fatal ${E_VERNUM} $? "could not update package.json version number and staged"
    fi
    
    if jq ".metadata.version = \"${NEW_VERSION}\"" tree-sitter.json > tree-sitter.json-new; then
        cp tree-sitter.json-new tree-sitter.json
        rm tree-sitter.json-new
        git_add tree-sitter.json
        echo "├─ updated tree-sitter.json version"
     else
        fatal ${E_VERNUM} $?  "Error: could not update tree-sitter.json version number and staged"
    fi
    
    if /usr/bin/sed -i '' -E "s|^(\/\/ Version:[[:space:]]*).*|\1${NEW_VERSION}|" grammar.js ; then
        git add grammar.js
        echo "├─ updated grammar.js version"
     else
        fatal ${E_VERNUM} $?  "could not update grammar.js version number and staged"
    fi
}

function commit_and_tag() {
    if git commit -m "chore: prepare release ${NEW_RELEASE}" >>release.log 2>&1; then
        echo "├─ created release commit"
    else
        fatal ${E_GITCMD} $? "Git could not commit the staged changes"
    fi
    if git tag -a -m "Release version ${NEW_RELEASE}" "v${NEW_RELEASE}" >>release.log 2>&1; then
        echo "├─ created version tag"
    else
        fatal ${E_GITCMD} $?  "Git could not create the new version tag"
    fi
}

function publish_binding() {
    local language=$1
    if make "publish_${language}" >>release.log 2>&1; then
        echo "├─ published ${language} binding"
    else
        fatal ${E_PUBBND} $? "publishing the ${language} binding failed"
    fi
}

function push_to_upstream() {
    if git push --atomic "refs/tag/v${NEW_VERSION}" >>release.log 2>&1; then
        echo "├─ pushed tag and changes upstream"
    else
        fatal ${E_GITCMD} $?  "Git could not push the new ref tag"
    fi
}


if [[ "${1}" =~ ^-h|--help$ ]] ; then
    cat << EOF
Usage: ${0} [options] [version-spec]

VERSION SPEC

  The version spec denotes how the version is to be updated, if not specified the
  value 'patch' is assumed. The following are allows values, note that those that
  do not auto-increment compose as one might expect.

  'patch'       Auto-increment the patch component, removing any labels.
  'minor'       Auto-increment the minor component, setting patch to zero.
  'major'       Auto-increment the minor component, setting minor and patch to zero.
  <pp>          Replace the patch component.
  <mi>.<pp>     Replace the minor and patch component.
  +<id>         Append/replace build identifier.
  -<id>         Append/replace pre-release identifier.
  <ma>.<mi>.<pp>-<id>+<id>
                Set a complete version identifier with major, minor and patch numbers
                as well as pre-release and build identifiers.

OPTIONS

  -h --help     Show this help

FILES

  This tool updates version details in the files 'Cargo.toml', 'package.json',
  'pyproject.toml', and 'tree-sitter.json'. It also checks the file 'CHANGES.md'
  to ensure it has an entry for the new version.

  The tool attempts to capture the output of all sub-tools in a single 'release.log'
  for review if failures occur, this can be safely removed and should not be put
  into version control.

ERRORS

  E_INVARG (1)  Invalid argument
  E_PREREQ (2)  Failing pre-requisite action
  E_VERNUM (3)  Failure to update version number in required file
  E_GITCMD (4)  Git command failed
  E_PUBBND (5)  Failed to publish binding
EOF
    exit 0
fi

fetch_latest_crate_version
echo "Latest published crate is ${PUBLISHED}"

calculate_new_version "${1}"
echo "├─ calculated new version is ${NEW_VERSION}"

echo "Generating new release ${PUBLISHED} => ${NEW_VERSION} @ $(date)" > release.log

#ensure_tooling
#ensure_grammar_builds
#ensure_rust_binding_builds
ensure_changes_listed

update_version_numbers
#commit_and_tag

#publish_binding rust
#publish_binding node
#publish_binding python

#push_to_upstream

echo "└─ Done."