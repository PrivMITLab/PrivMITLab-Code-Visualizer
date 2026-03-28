import { Parser, ParseResult } from './baseParser';
import { JSParser } from './jsParser';
import { PythonParser } from './pythonParser';
import { CppParser } from './cppParser';
import { JavaParser } from './javaParser';
import { GoParser } from './goParser';
import { RubyParser } from './rubyParser';
import { RustParser } from './rustParser';
import { PHPParser } from './phpParser';
import { SwiftParser } from './swiftParser';
import { KotlinParser } from './kotlinParser';
import { CSharpParser } from './csharpParser';
import { CParser } from './cParser';
import { ShellParser } from './shellParser';

/**
 * Parser Factory
 * Detects language and creates appropriate parser
 */
export class ParserFactory {
  private static parsers: Parser[] = [
    new JSParser(),
    new PythonParser(),
    new CppParser(),
    new JavaParser(),
    new GoParser(),
    new RubyParser(),
    new RustParser(),
    new PHPParser(),
    new SwiftParser(),
    new KotlinParser(),
    new CSharpParser(),
    new CParser(),
    new ShellParser(),
  ];

  static getParser(fileName: string, code: string): Parser | null {
    // First try to detect by file extension
    const extension = fileName.substring(fileName.lastIndexOf('.'));
    for (const parser of this.parsers) {
      if (parser.getExtensions().includes(extension)) {
        return parser;
      }
    }

    // Fallback: detect by language patterns in code
    return this.detectByContent(code);
  }

  static getAllExtensions(): string[] {
    return this.parsers.flatMap(parser => parser.getExtensions());
  }

  static getSupportedLanguages(): string[] {
    return this.parsers.map(parser => parser.getLang());
  }

  static parse(code: string, fileName: string = 'code.js'): ParseResult {
    const parser = this.getParser(fileName, code);
    if (!parser) {
      return {
        functions: [],
        classes: [],
        imports: [],
        calls: [],
        errors: [{
          line: 1,
          message: `Unsupported file type: ${fileName}. Supported extensions: ${this.getAllExtensions().join(', ')}`,
          severity: 'error',
        }],
      };
    }

    try {
      return parser.parse(code);
    } catch (error) {
      return {
        functions: [],
        classes: [],
        imports: [],
        calls: [],
        errors: [{
          line: 1,
          message: `Parse error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          severity: 'error',
        }],
      };
    }
  }

  private static detectByContent(code: string): Parser | null {
    const lines = code.split('\n').slice(0, 20);
    
    // Python indicators
    if (lines.some(line => line.trim().startsWith('def ') || line.trim().startsWith('class ') && line.trim().endsWith(':')) ||
        lines.some(line => line.includes('import ') && !line.includes('from ')) ||
        lines.some(line => line.includes('print(') && !line.includes(';'))) {
      return this.findParser('.py');
    }

    // Ruby indicators
    if (lines.some(line => line.trim().startsWith('def ') || line.trim().startsWith('class ') || line.trim().startsWith('end')) ||
        lines.some(line => line.includes('require ') || line.includes('require_relative'))) {
      return this.findParser('.rb');
    }

    // Go indicators
    if (lines.some(line => line.includes('package ') && !line.includes('import')) ||
        lines.some(line => line.includes('func ') && line.includes('(')) ||
        lines.some(line => line.includes('fmt.'))) {
      return this.findParser('.go');
    }

    // Rust indicators
    if (lines.some(line => line.includes('fn ') && line.includes('->')) ||
        lines.some(line => line.includes('let mut')) ||
        lines.some(line => line.includes('impl ') || line.includes('pub fn'))) {
      return this.findParser('.rs');
    }

    // Swift indicators
    if (lines.some(line => line.includes('func ') && !line.includes('function')) ||
        lines.some(line => line.includes('var ') || line.includes('let ')) ||
        lines.some(line => line.includes('import Foundation') || line.includes('import UIKit'))) {
      return this.findParser('.swift');
    }

    // Kotlin indicators
    if (lines.some(line => line.trim().startsWith('fun ') || line.trim().startsWith('data class') || line.trim().startsWith('object ')) ||
        lines.some(line => line.includes('val ') || line.includes('var ')) ||
        lines.some(line => line.includes('println(') || line.includes('kotlin'))) {
      return this.findParser('.kt');
    }

    // PHP indicators
    if (lines.some(line => line.includes('<?php') || line.includes('<?=')) ||
        lines.some(line => line.includes('$') && line.includes('->')) ||
        lines.some(line => line.includes('function ') && line.includes('$'))) {
      return this.findParser('.php');
    }

    // C# indicators
    if (lines.some(line => line.includes('using System') || line.includes('namespace ')) ||
        lines.some(line => line.includes('Console.WriteLine')) ||
        lines.some(line => line.includes('class ') && line.includes('{'))) {
      return this.findParser('.cs');
    }

    // C indicators
    if (lines.some(line => line.includes('#include <stdio') || line.includes('#include <stdlib')) ||
        lines.some(line => line.includes('int main(') || line.includes('void main(')) ||
        lines.some(line => line.includes('printf(') || line.includes('scanf('))) {
      return this.findParser('.c');
    }

    // C++ indicators
    if (lines.some(line => line.includes('#include <iostream>') || line.includes('std::')) ||
        lines.some(line => line.includes('cout <<') || line.includes('cin >>')) ||
        lines.some(line => line.includes('using namespace std'))) {
      return this.findParser('.cpp');
    }

    // Java indicators
    if (lines.some(line => line.includes('public class') || line.includes('private class')) ||
        lines.some(line => line.includes('System.out.println')) ||
        lines.some(line => line.includes('import java.'))) {
      return this.findParser('.java');
    }

    // JavaScript/TypeScript indicators
    if (lines.some(line => line.includes('function ') || line.includes('=>')) ||
        lines.some(line => line.includes('const ') || line.includes('let ') || line.includes('var ')) ||
        lines.some(line => line.includes('export ') || line.includes('import '))) {
      return this.findParser('.js');
    }

    // Shell indicators
    if (lines[0]?.startsWith('#!/bin/bash') || lines[0]?.startsWith('#!/bin/sh') ||
        lines.some(line => line.includes('echo ') || line.includes('$1'))) {
      return this.findParser('.sh');
    }

    // Default to JavaScript
    return this.findParser('.js');
  }

  private static findParser(extension: string): Parser | null {
    for (const parser of this.parsers) {
      if (parser.getExtensions().includes(extension)) {
        return parser;
      }
    }
    return null;
  }
}