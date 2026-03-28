import React, { useState, useRef, useEffect } from 'react';
import { CodeEditor } from './components/CodeEditor';
import { ParserFactory } from './parser/parserFactory';
import { LayoutEngine } from './visualizer/layoutEngine';
import { GraphRenderer } from './visualizer/graphRenderer';
import { FileLoader } from './utils/fileLoader';
import { Exporter } from './utils/exporter';
import { cn } from './utils/cn';
import type { ParseResult } from './parser/baseParser';
import type { GraphData } from './visualizer/graphRenderer';

// Sample code for each language
const sampleCodeJS = `// JavaScript Sample
function login(username, password) {
  if (validateUser(username)) {
    const isValid = checkPassword(password);
    if (isValid) {
      createSession(username);
      return true;
    }
  }
  return false;
}

function validateUser(username) {
  return username && username.length > 3;
}

function checkPassword(password) {
  return password === 'secure123';
}

function createSession(username) {
  console.log("Session created for " + username);
}

// Call the main function
login('admin', 'secure123');`;

const sampleCodePY = `# Python Sample
def login(username, password):
    if validate_user(username):
        is_valid = check_password(password)
        if is_valid:
            create_session(username)
            return True
    return False

def validate_user(username):
    return username and len(username) > 3

def check_password(password):
    return password == 'secure123'

def create_session(username):
    print(f"Session created for {username}")

# Call the main function
login('admin', 'secure123')`;

const sampleCodeTS = `// TypeScript Sample
interface User {
  username: string;
  password: string;
}

function login(user: User): boolean {
  if (validateUser(user.username)) {
    const isValid = checkPassword(user.password);
    if (isValid) {
      createSession(user.username);
      return true;
    }
  }
  return false;
}

function validateUser(username: string): boolean {
  return username && username.length > 3;
}

function checkPassword(password: string): boolean {
  return password === 'secure123';
}

function createSession(username: string): void {
  console.log("Session created for " + username);
}

// Call the main function
login({ username: 'admin', password: 'secure123' });`;

const sampleCodeJAVA = `// Java Sample
public class AuthService {
    public boolean login(String username, String password) {
        if (validateUser(username)) {
            boolean isValid = checkPassword(password);
            if (isValid) {
                createSession(username);
                return true;
            }
        }
        return false;
    }

    private boolean validateUser(String username) {
        return username != null && username.length() > 3;
    }

    private boolean checkPassword(String password) {
        return "secure123".equals(password);
    }

    private void createSession(String username) {
        System.out.println("Session created for " + username);
    }

    public static void main(String[] args) {
        new AuthService().login("admin", "secure123");
    }
}`;

const sampleCodeCPP = `// C++ Sample
#include <iostream>
#include <string>

bool login(std::string username, std::string password) {
    if (validateUser(username)) {
        bool isValid = checkPassword(password);
        if (isValid) {
            createSession(username);
            return true;
        }
    }
    return false;
}

bool validateUser(std::string username) {
    return !username.empty() && username.length() > 3;
}

bool checkPassword(std::string password) {
    return password == "secure123";
}

void createSession(std::string username) {
    std::cout << "Session created for " << username << std::endl;
}

int main() {
    login("admin", "secure123");
    return 0;
}`;

const sampleCodeGO = `// Go Sample
package main

import "fmt"

func login(username, password string) bool {
    if validateUser(username) {
        isValid := checkPassword(password)
        if isValid {
            createSession(username)
            return true
        }
    }
    return false
}

func validateUser(username string) bool {
    return len(username) > 3
}

func checkPassword(password string) bool {
    return password == "secure123"
}

func createSession(username string) {
    fmt.Printf("Session created for %s\\n", username)
}

func main() {
    login("admin", "secure123")
}`;

const sampleCodeRB = `# Ruby Sample
def login(username, password)
  if validate_user(username)
    is_valid = check_password(password)
    if is_valid
      create_session(username)
      return true
    end
  end
  false
end

def validate_user(username)
  username && username.length > 3
end

def check_password(password)
  password == 'secure123'
end

def create_session(username)
  puts "Session created for #{username}"
end

# Call the main function
login('admin', 'secure123')`;

const sampleCodeRS = `// Rust Sample
fn login(username: &str, password: &str) -> bool {
    if validate_user(username) {
        let is_valid = check_password(password);
        if is_valid {
            create_session(username);
            return true;
        }
    }
    false
}

fn validate_user(username: &str) -> bool {
    username.len() > 3
}

fn check_password(password: &str) -> bool {
    password == "secure123"
}

fn create_session(username: &str) {
    println!("Session created for {}", username);
}

fn main() {
    login("admin", "secure123");
}`;

const sampleCodePHP = `<?php
// PHP Sample
function login($username, $password) {
    if (validateUser($username)) {
        $isValid = checkPassword($password);
        if ($isValid) {
            createSession($username);
            return true;
        }
    }
    return false;
}

function validateUser($username) {
    return !empty($username) && strlen($username) > 3;
}

function checkPassword($password) {
    return $password === 'secure123';
}

function createSession($username) {
    echo "Session created for $username";
}

// Call the main function
login('admin', 'secure123');
?>`;

const sampleCodeSWIFT = `// Swift Sample
func login(username: String, password: String) -> Bool {
    if validateUser(username) {
        let isValid = checkPassword(password)
        if isValid {
            createSession(username)
            return true
        }
    }
    return false
}

func validateUser(_ username: String) -> Bool {
    return username.count > 3
}

func checkPassword(_ password: String) -> Bool {
    return password == "secure123"
}

func createSession(_ username: String) {
    print("Session created for \\(username)")
}

// Call the main function
login(username: "admin", password: "secure123")`;

const sampleCodeKT = `// Kotlin Sample
fun login(username: String, password: String): Boolean {
    if (validateUser(username)) {
        val isValid = checkPassword(password)
        if (isValid) {
            createSession(username)
            return true
        }
    }
    return false
}

fun validateUser(username: String): Boolean {
    return username.isNotEmpty() && username.length > 3
}

fun checkPassword(password: String): Boolean {
    return password == "secure123"
}

fun createSession(username: String) {
    println("Session created for $username")
}

// Call the main function
fun main() {
    login("admin", "secure123")
}`;

const sampleCodeCS = `// C# Sample
public class AuthService
{
    public bool Login(string username, string password)
    {
        if (ValidateUser(username))
        {
            bool isValid = CheckPassword(password);
            if (isValid)
            {
                CreateSession(username);
                return true;
            }
        }
        return false;
    }

    private bool ValidateUser(string username)
    {
        return !string.IsNullOrEmpty(username) && username.Length > 3;
    }

    private bool CheckPassword(string password)
    {
        return password == "secure123";
    }

    private void CreateSession(string username)
    {
        Console.WriteLine($"Session created for {username}");
    }

    public static void Main()
    {
        new AuthService().Login("admin", "secure123");
    }
}`;

const sampleCodeC = `// C Sample
#include <stdio.h>
#include <string.h>

int login(const char *username, const char *password) {
    if (validate_user(username)) {
        int isValid = check_password(password);
        if (isValid) {
            create_session(username);
            return 1;
        }
    }
    return 0;
}

int validate_user(const char *username) {
    return strlen(username) > 3;
}

int check_password(const char *password) {
    return strcmp(password, "secure123") == 0;
}

void create_session(const char *username) {
    printf("Session created for %s\\n", username);
}

int main() {
    login("admin", "secure123");
    return 0;
}`;

const sampleCodeSH = "#!/bin/bash\n# Shell/Bash Sample\n\nlogin() {\n    local username=$1\n    local password=$2\n    \n    if validate_user \"$username\"; then\n        if check_password \"$password\"; then\n            create_session \"$username\"\n            return 0\n        fi\n    fi\n    return 1\n}\n\nvalidate_user() {\n    test ${#1} -gt 3\n}\n\ncheck_password() {\n    test \"$1\" = \"secure123\"\n}\n\ncreate_session() {\n    echo \"Session created for $1\"\n}\n\n# Call the main function\nlogin \"admin\" \"secure123\";";

const sampleCodeMap: Record<string, { code: string; ext: string }> = {
  'sample.js': { code: sampleCodeJS, ext: '.js' },
  'sample.ts': { code: sampleCodeTS, ext: '.ts' },
  'sample.py': { code: sampleCodePY, ext: '.py' },
  'sample.java': { code: sampleCodeJAVA, ext: '.java' },
  'sample.cpp': { code: sampleCodeCPP, ext: '.cpp' },
  'sample.go': { code: sampleCodeGO, ext: '.go' },
  'sample.rb': { code: sampleCodeRB, ext: '.rb' },
  'sample.rs': { code: sampleCodeRS, ext: '.rs' },
  'sample.php': { code: sampleCodePHP, ext: '.php' },
  'sample.swift': { code: sampleCodeSWIFT, ext: '.swift' },
  'sample.kt': { code: sampleCodeKT, ext: '.kt' },
  'sample.cs': { code: sampleCodeCS, ext: '.cs' },
  'sample.c': { code: sampleCodeC, ext: '.c' },
  'sample.sh': { code: sampleCodeSH, ext: '.sh' },
};

export default function App() {
  const [code, setCode] = useState('');
  const [fileName, setFileName] = useState('code.js');
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [diagramType, setDiagramType] = useState('function-call');
  const [isDragging, setIsDragging] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState('JavaScript/TypeScript');

  const canvasRef = useRef<HTMLDivElement>(null);
  const graphRendererRef = useRef<GraphRenderer | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize graph renderer
  useEffect(() => {
    if (canvasRef.current && !graphRendererRef.current) {
      graphRendererRef.current = new GraphRenderer(canvasRef.current);
    }

    return () => {
      if (graphRendererRef.current) {
        graphRendererRef.current.destroy();
        graphRendererRef.current = null;
      }
    };
  }, []);

  // Render graph when data changes
  useEffect(() => {
    if (graphRendererRef.current && graphData) {
      graphRendererRef.current.render(graphData);
    }
  }, [graphData]);

  // Handle search
  useEffect(() => {
    if (graphRendererRef.current) {
      if (searchQuery.trim()) {
        graphRendererRef.current.search(searchQuery);
      } else {
        graphRendererRef.current.clearSearch();
      }
    }
  }, [searchQuery]);

  const showError = (message: string) => {
    setError(message);
    setTimeout(() => setError(null), 5000);
  };

  const showSuccess = (message: string) => {
    setSuccess(message);
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    setLoading(true);
    setTimeout(() => {
      parseCode(newCode, fileName);
      setLoading(false);
    }, 300);
  };

  const parseCode = (codeToParse: string, name: string) => {
    if (!codeToParse.trim()) {
      setParseResult(null);
      setGraphData(null);
      return;
    }

    try {
      const result = ParserFactory.parse(codeToParse, name);
      
      if (result.errors.length > 0) {
        const errors = result.errors.filter(e => e.severity === 'error');
        if (errors.length > 0) {
          showError('Parse errors: ' + errors.map(e => e.message).join('; '));
        }
      }

      setParseResult(result);
      setLanguage(ParserFactory.getParser(name, codeToParse)?.getLang() || 'Unknown');
      
      const data = LayoutEngine.generateGraphData(result, { diagramType: diagramType as any });
      setGraphData(data);
    } catch (err) {
      showError('Failed to parse code: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  const handleDiagramTypeChange = (type: string) => {
    setDiagramType(type);
    if (parseResult) {
      const data = LayoutEngine.generateGraphData(parseResult, { diagramType: type as any });
      setGraphData(data);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    
    if (!FileLoader.validateFileSize(file, 10)) {
      showError('File size exceeds 10MB limit');
      return;
    }

    const supportedExtensions = ParserFactory.getAllExtensions();
    if (!FileLoader.isSupportedFile(file.name, supportedExtensions)) {
      showError('Unsupported file type. Supported: ' + supportedExtensions.join(', '));
      return;
    }

    try {
      setLoading(true);
      const loadedFile = await FileLoader.loadFromFile(file);
      setCode(loadedFile.content);
      setFileName(loadedFile.name);
      parseCode(loadedFile.content, loadedFile.name);
      showSuccess('Loaded ' + loadedFile.name + ' (' + FileLoader.formatFileSize(loadedFile.size) + ')');
    } catch (error) {
      showError('Failed to load file: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = async (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);

    try {
      const files = await FileLoader.loadFromDrop(event.nativeEvent);
      if (files.length === 0) return;

      const file = files[0];
      const supportedExtensions = ParserFactory.getAllExtensions();
      
      if (!FileLoader.isSupportedFile(file.name, supportedExtensions)) {
        showError('Unsupported file type. Supported: ' + supportedExtensions.join(', '));
        return;
      }

      setLoading(true);
      setCode(file.content);
      setFileName(file.name);
      parseCode(file.content, file.name);
      showSuccess('Loaded ' + file.name + ' (' + FileLoader.formatFileSize(file.size) + ')');
    } catch (error) {
      showError('Failed to load file: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleExport = (format: 'png' | 'svg' | 'json') => {
    if (!canvasRef.current || !parseResult) {
      showError('Nothing to export');
      return;
    }

    try {
      const baseName = fileName.replace(/[^/.]+$/, '');
      
      switch (format) {
        case 'png':
          Exporter.exportPNG(canvasRef.current, baseName + '-diagram.png');
          showSuccess('Diagram exported as PNG');
          break;
        case 'svg':
          Exporter.exportSVG(canvasRef.current, baseName + '-diagram.svg');
          showSuccess('Diagram exported as SVG');
          break;
        case 'json':
          Exporter.exportGraphData(parseResult, baseName + '-data.json');
          showSuccess('Graph data exported as JSON');
          break;
      }
    } catch (error) {
      showError('Export failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  const handleLoadSample = (sampleKey: string) => {
    const sample = sampleCodeMap[sampleKey];
    if (sample) {
      setCode(sample.code);
      setFileName('sample' + sample.ext);
      parseCode(sample.code, 'sample' + sample.ext);
      showSuccess('Sample code loaded');
    }
  };

  const handleClear = () => {
    setCode('');
    setFileName('code.js');
    setParseResult(null);
    setGraphData(null);
    setSearchQuery('');
    if (graphRendererRef.current) {
      graphRendererRef.current.clearSearch();
    }
    showSuccess('Editor cleared');
  };

  const diagramTypes = LayoutEngine.getDiagramTypes();
  const supportedLanguages = ParserFactory.getSupportedLanguages();

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#0d1117' }}>
      {/* Header */}
      <header className="px-6 py-4 border-b" style={{ borderColor: '#30363d', background: 'linear-gradient(180deg, #161b22 0%, #0d1117 100%)' }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #58a6ff, #a371f7)' }}>
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold" style={{ color: '#f0f6fc' }}>PrivMITLab Code Visualizer</h1>
              <p className="text-sm" style={{ color: '#8b949e' }}>Transform code into interactive diagrams</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm" style={{ color: '#8b949e' }}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#3fb950', boxShadow: '0 0 8px #3fb950' }}></span>
              <span>Your code never leaves your browser</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Left Panel - Code Editor */}
        <div className="w-1/2 flex flex-col border-r" style={{ borderColor: '#30363d' }}>
          <div className="px-4 py-3 border-b" style={{ borderColor: '#30363d', backgroundColor: '#161b22' }}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold" style={{ color: '#f0f6fc' }}>Code Editor</h2>
              <div className="flex items-center space-x-2">
                <span className="text-xs px-2 py-1 rounded" style={{ backgroundColor: 'rgba(88, 166, 255, 0.15)', color: '#58a6ff' }}>{language}</span>
                <span style={{ color: '#6e7681' }}>*</span>
                <span className="text-xs" style={{ color: '#8b949e' }}>{fileName}</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileUpload}
                accept={ParserFactory.getAllExtensions().join(',')}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 text-sm rounded-md transition-colors"
                style={{ backgroundColor: '#238636', color: 'white' }}
              >
                Upload File
              </button>
              
              <select
                onChange={(e) => handleLoadSample(e.target.value)}
                className="px-3 py-1.5 text-sm rounded-md"
                style={{ backgroundColor: '#21262d', borderColor: '#30363d', color: '#f0f6fc' }}
              >
                <option value="sample.js">Load Sample</option>
                {supportedLanguages.map(lang => {
                  const exts: Record<string, string> = {
                    'JavaScript': '.js',
                    'TypeScript': '.ts',
                    'Python': '.py',
                    'Java': '.java',
                    'C++': '.cpp',
                    'Go': '.go',
                    'Ruby': '.rb',
                    'Rust': '.rs',
                    'PHP': '.php',
                    'Swift': '.swift',
                    'Kotlin': '.kt',
                    'C#': '.cs',
                    'C': '.c',
                    'Shell/Bash': '.sh'
                  };
                  const ext = exts[lang] || '.txt';
                  return (
                    <option key={lang} value={'sample' + ext}>{lang}</option>
                  );
                })}
              </select>
              
              <button
                onClick={handleClear}
                className="px-3 py-1.5 text-sm rounded-md transition-colors"
                style={{ backgroundColor: '#da3633', color: 'white' }}
              >
                Clear
              </button>
            </div>
          </div>
          
          <div className="flex-1 relative">
            <CodeEditor
              value={code}
              onChange={handleCodeChange}
              placeholder="Paste your code here or upload a file..."
            />
            
            {/* Drag and drop overlay */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragging(false);
              }}
              onDrop={handleDrop}
              className={cn(
                'absolute inset-0 pointer-events-none transition-opacity',
                isDragging && 'pointer-events-auto',
                isDragging && 'bg-blue-500 bg-opacity-10'
              )}
              style={isDragging ? { backgroundColor: 'rgba(88, 166, 255, 0.1)', border: '2px dashed #58a6ff' } : {}}
            >
              {isDragging && (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <svg className="w-16 h-16 mx-auto mb-4" style={{ color: '#58a6ff' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <p className="text-lg font-semibold" style={{ color: '#58a6ff' }}>Drop file here</p>
                    <p className="text-sm" style={{ color: '#8b949e' }}>Supports {ParserFactory.getAllExtensions().join(', ')}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Loading indicator */}
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: 'rgba(13, 17, 23, 0.75)' }}>
                <div className="text-center">
                  <div className="w-10 h-10 mx-auto mb-2 rounded-full animate-spin" style={{ border: '3px solid #21262d', borderTopColor: '#58a6ff' }}></div>
                  <p style={{ color: '#8b949e' }}>Processing...</p>
                </div>
              </div>
            )}
          </div>

          {/* Parse Results */}
          {parseResult && (
            <div className="px-4 py-3 border-t flex items-center space-x-6 text-sm" style={{ borderColor: '#30363d', backgroundColor: '#161b22' }}>
              <div className="text-center">
                <div className="text-lg font-semibold" style={{ color: '#f0f6fc' }}>{parseResult.functions.length}</div>
                <div className="text-xs" style={{ color: '#8b949e' }}>Functions</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold" style={{ color: '#f0f6fc' }}>{parseResult.classes.length}</div>
                <div className="text-xs" style={{ color: '#8b949e' }}>Classes</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold" style={{ color: '#f0f6fc' }}>{parseResult.imports.length}</div>
                <div className="text-xs" style={{ color: '#8b949e' }}>Imports</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold" style={{ color: '#f0f6fc' }}>{parseResult.calls.length}</div>
                <div className="text-xs" style={{ color: '#8b949e' }}>Calls</div>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Diagram Canvas */}
        <div className="w-1/2 flex flex-col">
          <div className="px-4 py-3 border-b flex items-center justify-between flex-wrap gap-2" style={{ borderColor: '#30363d', backgroundColor: '#161b22' }}>
            <h2 className="text-lg font-semibold" style={{ color: '#f0f6fc' }}>Visualization</h2>
            
            <div className="flex items-center space-x-2 flex-wrap gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search nodes..."
                className="px-3 py-1.5 text-sm rounded-md"
                style={{ backgroundColor: '#21262d', borderColor: '#30363d', color: '#f0f6fc' }}
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <select
                value={diagramType}
                onChange={(e) => handleDiagramTypeChange(e.target.value)}
                className="px-3 py-1.5 text-sm rounded-md"
                style={{ backgroundColor: '#21262d', borderColor: '#30363d', color: '#f0f6fc' }}
              >
                {diagramTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => handleExport('png')}
                  className="px-3 py-1.5 text-sm rounded-md transition-colors"
                  style={{ backgroundColor: '#238636', color: 'white' }}
                >
                  PNG
                </button>
                <button
                  onClick={() => handleExport('svg')}
                  className="px-3 py-1.5 text-sm rounded-md transition-colors"
                  style={{ backgroundColor: '#8957e5', color: 'white' }}
                >
                  SVG
                </button>
                <button
                  onClick={() => handleExport('json')}
                  className="px-3 py-1.5 text-sm rounded-md transition-colors"
                  style={{ backgroundColor: '#1f6feb', color: 'white' }}
                >
                  JSON
                </button>
              </div>
            </div>
          </div>
          
          <div className="flex-1 relative" style={{ backgroundColor: '#0d1117' }}>
            <div ref={canvasRef} className="absolute inset-0" />
            
            {!graphData && (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <svg className="w-20 h-20 mx-auto mb-4" style={{ color: '#6e7681', opacity: 0.5 }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <p style={{ color: '#8b949e' }}>Visualize your code to see interactive diagrams</p>
                  <p className="text-sm mt-2" style={{ color: '#6e7681' }}>Paste code or upload a file to get started</p>
                </div>
              </div>
            )}
          </div>

          {/* Legend */}
          {graphData && (
            <div className="px-4 py-3 border-t flex items-center justify-center space-x-6 text-xs" style={{ borderColor: '#30363d', backgroundColor: '#161b22' }}>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#238636' }}></div>
                <span style={{ color: '#8b949e' }}>Function</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#1f6feb' }}></div>
                <span style={{ color: '#8b949e' }}>Class</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#8957e5' }}></div>
                <span style={{ color: '#8b949e' }}>Module</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#d29922' }}></div>
                <span style={{ color: '#8b949e' }}>Entry/Exit</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="fixed bottom-4 right-4 px-4 py-3 rounded-md shadow-lg max-w-sm" style={{ backgroundColor: '#da3633', color: 'white' }}>
          <div className="flex items-center space-x-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
        </div>
      )}
      
      {success && (
        <div className="fixed bottom-4 right-4 px-4 py-3 rounded-md shadow-lg max-w-sm" style={{ backgroundColor: '#238636', color: 'white' }}>
          <div className="flex items-center space-x-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>{success}</span>
          </div>
        </div>
      )}
    </div>
  );
}