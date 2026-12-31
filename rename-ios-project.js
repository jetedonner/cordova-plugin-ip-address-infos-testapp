#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const projectName = 'Cordova-Plugin-IPAdress-Infos-TestApp';
const iosPath = path.join(__dirname, 'platforms', 'ios');
const force = process.argv.slice(2).includes('--force');
const unknownArgs = process.argv.slice(2).filter((arg) => arg !== '--force');

function fail(message) {
    console.error(`Error: ${message}`);
    process.exit(1);
}

if (unknownArgs.length > 0) {
    fail(`Unknown argument: ${unknownArgs[0]}`);
}

if (!fs.existsSync(iosPath)) {
    fail('platforms/ios was not found. Add the iOS platform first.');
}

const customProjectPath = path.join(iosPath, `${projectName}.xcodeproj`);
const customWorkspacePath = path.join(iosPath, `${projectName}.xcworkspace`);

const appProjectPath = path.join(iosPath, 'App.xcodeproj');
let sourceProjectPath = appProjectPath;

if (!fs.existsSync(sourceProjectPath)) {
    const candidates = fs.readdirSync(iosPath, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && entry.name.endsWith('.xcodeproj'))
        .map((entry) => path.join(iosPath, entry.name))
        .filter((candidate) => path.basename(candidate) !== `${projectName}.xcodeproj`);

    if (candidates.length !== 1) {
        fail('Could not identify one source Xcode project. Expected App.xcodeproj or exactly one existing project.');
    }

    sourceProjectPath = candidates[0];
}

const sourceProjectName = path.basename(sourceProjectPath, '.xcodeproj');
const sourceWorkspacePath = path.join(iosPath, `${sourceProjectName}.xcworkspace`);

if (!fs.existsSync(sourceWorkspacePath)) {
    fail(`The matching workspace was not found: ${sourceWorkspacePath}`);
}

if (sourceProjectPath === customProjectPath || sourceWorkspacePath === customWorkspacePath) {
    fail('The custom-named project cannot be used as the Cordova source project.');
}

const destinationExists = fs.existsSync(customProjectPath) || fs.existsSync(customWorkspacePath);
if (destinationExists && !force) {
    fail(`The custom project already exists. Re-run with --force to replace only ${projectName}.xcodeproj and ${projectName}.xcworkspace.`);
}

if (force) {
    for (const destination of [customProjectPath, customWorkspacePath]) {
        if (fs.existsSync(destination)) {
            fs.rmSync(destination, { recursive: true, force: true });
        }
    }
}

fs.cpSync(sourceProjectPath, customProjectPath, { recursive: true, errorOnExist: true });
fs.cpSync(sourceWorkspacePath, customWorkspacePath, { recursive: true, errorOnExist: true });

function updateProjectDisplayName(projectFile) {
    let content = fs.readFileSync(projectFile, 'utf8');
    const lines = content.split(/\r?\n/);
    const isaIndex = lines.findIndex((line) => /\bisa = PBXProject;/.test(line));

    if (isaIndex === -1) {
        throw new Error(`Could not find PBXProject in ${projectFile}`);
    }

    const isaIndent = lines[isaIndex].match(/^\s*/)[0];
    const objectIndent = isaIndent.slice(0, -1);
    const endIndex = lines.findIndex((line, index) => index > isaIndex && line === `${objectIndent}};`);

    if (endIndex === -1) {
        throw new Error(`Could not find the end of the PBXProject object in ${projectFile}`);
    }

    const nameIndex = lines.findIndex((line, index) => {
        if (index <= isaIndex || index >= endIndex) {
            return false;
        }
        return /^\s*name\s*=/.test(line);
    });

    if (nameIndex === -1) {
        lines.splice(isaIndex + 1, 0, `${isaIndent}name = "${projectName}";`);
    } else {
        lines[nameIndex] = lines[nameIndex].replace(
            /name\s*=\s*(?:"(?:[^"\\]|\\.)*"|[^;]+);/,
            `name = "${projectName}";`
        );
    }

    content = lines.join('\n');
    content = content.replaceAll(
        `PBXProject "${sourceProjectName}"`,
        `PBXProject "${projectName}"`
    );
    fs.writeFileSync(projectFile, content);
}

function rewriteProjectReferences(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const filePath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            rewriteProjectReferences(filePath);
            continue;
        }
        if (!entry.isFile() || !/\.(pbxproj|xcscheme|xcworkspacedata|plist)$/.test(entry.name)) {
            continue;
        }

        const data = fs.readFileSync(filePath);
        if (data.includes(0)) {
            continue;
        }

        const updated = data.toString('utf8').replaceAll(
            `${sourceProjectName}.xcodeproj`,
            `${projectName}.xcodeproj`
        );
        if (updated !== data.toString('utf8')) {
            fs.writeFileSync(filePath, updated);
        }
    }
}

const copiedProjectFile = path.join(customProjectPath, 'project.pbxproj');
if (!fs.existsSync(copiedProjectFile)) {
    fail(`The copied project is missing project.pbxproj: ${copiedProjectFile}`);
}

rewriteProjectReferences(customProjectPath);
rewriteProjectReferences(customWorkspacePath);
updateProjectDisplayName(copiedProjectFile);

const schemesPath = path.join(customWorkspacePath, 'xcshareddata', 'xcschemes');
if (fs.existsSync(schemesPath)) {
    for (const entry of fs.readdirSync(schemesPath, { withFileTypes: true })) {
        if (!entry.isFile() || !entry.name.endsWith('.xcscheme')) {
            continue;
        }

        const schemeName = path.basename(entry.name, '.xcscheme');
        if (schemeName === 'App' || schemeName === sourceProjectName) {
            const oldPath = path.join(schemesPath, entry.name);
            const newPath = path.join(schemesPath, `${projectName}.xcscheme`);
            if (oldPath !== newPath && fs.existsSync(newPath)) {
                fail(`Cannot rename scheme because the destination already exists: ${newPath}`);
            }
            if (oldPath !== newPath) {
                fs.renameSync(oldPath, newPath);
            }
        }
    }
}

console.log(`Created ${customWorkspacePath}`);
console.log(`Created ${customProjectPath}`);
console.log('Cordova’s original project files were left unchanged.');
