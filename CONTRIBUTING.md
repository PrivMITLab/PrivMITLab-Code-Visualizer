# Contributing to PrivMITLab Code Visualizer

Thank you for your interest in contributing to the PrivMITLab Code Visualizer! This document provides guidelines and instructions for contributing.

## 🚀 Getting Started

### Development Setup

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/your-username/code-visualizer.git
   cd code-visualizer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Create a new branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

### Project Structure

```
src/
├── components/     # React components
├── parser/         # Language parsers
├── visualizer/     # Graph rendering
├── utils/          # Utilities
└── App.tsx         # Main app
```

## 📝 Types of Contributions

### 🐛 Bug Reports

- Use the GitHub Issues template
- Include steps to reproduce
- Provide sample code that demonstrates the issue
- Mention your browser and OS

### 💡 Feature Requests

- Open an issue with the "enhancement" label
- Describe the use case and benefits
- Consider including mockups or examples
- Be open to discussion and alternatives

### 🔧 Code Contributions

#### Parser Improvements
- Add support for new language features
- Improve parsing accuracy
- Handle edge cases and syntax variations
- Add comprehensive tests

#### Visualization Enhancements
- New diagram types
- Improved layouts
- Better interactivity
- Performance optimizations

#### UI/UX Improvements
- Accessibility enhancements
- Responsive design improvements
- New themes or styling
- Better user workflows

## 🧪 Testing

### Manual Testing Checklist

- [ ] Test with all supported languages
- [ ] Test file upload and drag-and-drop
- [ ] Test all diagram types
- [ ] Test export functionality
- [ ] Test search and highlight
- [ ] Test zoom and pan
- [ ] Test responsive design on different screen sizes
- [ ] Test browser compatibility

### Adding New Language Support

1. Create parser in `src/parser/`
2. Extend base parser class
3. Add language detection in factory
4. Add tests with sample code
5. Update documentation

Example:
```typescript
export class NewLanguageParser extends BaseParser {
  parse(code: string): ParseResult {
    // Implementation
  }
  
  getLang(): string {
    return 'NewLanguage';
  }
  
  getExtensions(): string[] {
    return ['.nl'];
  }
}
```

## 🎨 Code Style

### TypeScript/JavaScript
- Use TypeScript for all new code
- Follow existing code style and formatting
- Use meaningful variable and function names
- Add JSDoc comments for public APIs
- Keep functions small and focused

### React Components
- Use functional components with hooks
- Follow the existing component structure
- Use TypeScript interfaces for props
- Keep components focused and reusable

### CSS/Styling
- Use Tailwind CSS classes
- Follow the existing color scheme
- Ensure responsive design
- Test on different screen sizes

## 📖 Documentation

- Update README.md for new features
- Add JSDoc comments to public APIs
- Include examples in documentation
- Update screenshots if UI changes
- Add to CHANGELOG.md

## 🔄 Pull Request Process

1. **Update documentation**
   - Add your changes to CHANGELOG.md
   - Update README.md if needed
   - Add JSDoc comments

2. **Test your changes**
   - Run manual testing checklist
   - Test with various code samples
   - Verify no console errors

3. **Submit PR**
   - Use descriptive title
   - Reference any related issues
   - Include screenshots for UI changes
   - Describe testing performed

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Manual testing completed
- [ ] Tested with sample code
- [ ] Verified export functionality
- [ ] Responsive design tested

## Screenshots
(If applicable)

## Related Issues
Closes #123
```

## 🌟 Recognition

Contributors will be:
- Listed in README.md
- Mentioned in release notes
- Given credit for their work
- Invited to join the organization

## ❓ Questions?

- Check existing issues and discussions
- Open a new discussion for questions
- Tag maintainers in issues
- Join our community chat

## 📜 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to PrivMITLab Code Visualizer! 🎉