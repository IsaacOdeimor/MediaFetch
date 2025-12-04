# Contributing to VideoDL

Thank you for your interest in contributing! We love your enthusiasm and appreciate all contributions.

## 🤝 Code of Conduct

Be respectful, inclusive, and constructive. We're committed to providing a welcoming community.

## 🚀 Getting Started

### Setup Development Environment

1. **Fork & Clone**
   ```bash
   git clone https://github.com/YOUR_USERNAME/video-downloader.git
   cd video-downloader
   ```

2. **Install Dependencies**
   ```bash
   pnpm install
   ```

3. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

4. **Start Development**
   ```bash
   pnpm run dev
   ```

## 📝 Commit Guidelines

### Format
```
[TYPE] Short description under 50 characters

Longer description explaining the change in more detail.
Can span multiple lines. Explain WHY, not just WHAT.

Fixes #123
Related to #456
```

### Types
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `style:` Code style (formatting, missing semicolons, etc.)
- `refactor:` Code refactor without feature changes
- `perf:` Performance improvement
- `test:` Test additions/changes
- `chore:` Dependency updates, build config, etc.

### Examples
```
feat: Add batch download support

Users can now download multiple videos at once.
Improves the download modal to handle arrays.

Fixes #234
```

```
fix: Correct progress bar calculation

The progress bar was showing incorrect percentages
due to floating point rounding errors.

Fixes #456
```

## ✅ Before Submitting

1. **Run Tests & Linting**
   ```bash
   pnpm run build    # Compile TypeScript
   pnpm run lint     # Check code style
   pnpm run format   # Auto-format code
   ```

2. **Test Locally**
   ```bash
   pnpm run dev      # Start dev server
   # Test the application manually
   ```

3. **Update Documentation**
   - Update README.md if adding features
   - Add comments for complex logic
   - Update API docs if changing endpoints

4. **Create Pull Request**
   - Clear description of changes
   - Reference related issues
   - Screenshots if UI changes

## 🎯 Areas for Contribution

### Easy (Good for Beginners)
- 📝 Documentation improvements
- 🐛 Bug fixes
- 🎨 UI/UX enhancements
- ✅ Tests
- 🏷️ Translation

### Medium
- 🔌 New API endpoints
- 🎬 Support for new platforms
- ⚡ Performance improvements
- 🔐 Security improvements

### Hard
- 🏗️ Architecture changes
- 🗄️ Database integration
- 📱 Mobile app
- 🔗 Plugin system

## 🐛 Bug Reports

### Found a Bug?

1. **Check if already reported**
   - Search [Issues](../../issues)

2. **Create Issue**
   - Use bug report template
   - Include environment details
   - Provide reproduction steps
   - Add error messages/logs

### Good Bug Report Example
```
**Title:** Downloads fail with 403 error on TikTok videos

**Environment:**
- Node: 18.16.0
- OS: Windows 11
- Browser: Chrome 114

**Steps to reproduce:**
1. Go to https://app.example.com
2. Paste TikTok URL: https://www.tiktok.com/@user/video/123
3. Click Download
4. See error

**Expected:** Video downloads
**Actual:** 403 Forbidden error

**Error log:**
```
Error: 403 Forbidden
at axios.get (...)
```

## 💡 Feature Requests

### Have an Idea?

1. **Search existing requests**
   - Check [Issues](../../issues)

2. **Create Feature Request**
   - Use feature request template
   - Explain use case
   - Show examples
   - Discuss alternatives

### Good Feature Request Example
```
**Title:** Add support for Instagram Stories

**Problem:** 
Can only download reels/posts, not Stories

**Solution:**
Add Stories support to Instagram downloader

**Examples:**
- Story URL: https://www.instagram.com/stories/username/123
- Should download as single image/video

**Alternatives:**
- Could use third-party API instead of scraping
```

## 🔍 Code Review Process

1. **Automated Checks**
   - TypeScript compilation
   - ESLint
   - Tests

2. **Manual Review**
   - Code quality
   - Architecture fit
   - Documentation
   - Performance

3. **Feedback Loop**
   - Respond to feedback
   - Make requested changes
   - Re-request review

## 📚 Project Structure

```
src/
├── controllers/     # Request handlers (modify carefully)
├── services/        # Download logic (main contribution area)
├── routes/         # API routes
├── middleware/     # Express middleware
├── utils/          # Helper functions
└── types/          # TypeScript interfaces

public/            # Frontend (HTML, CSS, JS)
├── index.html
├── css/style.css
└── js/app.js
```

## 🎓 Key Files to Know

- `src/app.ts` - Express setup
- `src/services/tiktokDownloader.ts` - TikTok logic
- `src/services/instagramDownloader.ts` - Instagram logic
- `src/services/facebookDownloader.ts` - Facebook logic
- `public/js/app.js` - Frontend logic
- `package.json` - Dependencies & scripts
- `tsconfig.json` - TypeScript config

## 🧪 Testing

### Manual Testing
```bash
# Start server
pnpm run dev

# Test in browser
curl -X POST http://localhost:3000/api/download/tiktok \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.tiktok.com/@user/video/123","quality":"high"}'
```

### Automated Tests (if available)
```bash
pnpm run test
pnpm run test:watch
pnpm run test:coverage
```

## 📦 Dependencies

### Adding Dependencies

```bash
# Production dependency
pnpm add package-name

# Development dependency
pnpm add -D package-name

# Peer dependency
pnpm add -P package-name
```

**Before adding:**
- Check for alternatives
- Verify maintenance status
- Consider bundle size
- Discuss in issue first

## 🚨 Common Issues

### Can't push to fork
```bash
# Add upstream remote
git remote add upstream https://github.com/USERNAME/video-downloader.git
# Sync fork
git fetch upstream
git rebase upstream/main
git push origin main
```

### Merge conflicts
```bash
# Pull latest main
git fetch upstream
git rebase upstream/main
# Resolve conflicts, then force push
git push origin feature-branch -f
```

### Build fails locally
```bash
# Clean install
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm run build
```

## 🎉 Getting Help

- **Questions?** → Create a [Discussion](../../discussions)
- **Issues?** → Check [Issues](../../issues) or create new
- **Chat?** → Join our [Discord](https://discord.gg/example) (if available)
- **Email?** → contact@example.com

## 📖 Resources

- [Git Guide](https://git-scm.com/book)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Express.js Guide](https://expressjs.com/)
- [GitHub Docs](https://docs.github.com)

## 🏆 Recognition

Contributors are recognized in:
- README.md Contributors section
- Release notes
- GitHub Contributors graph
- Special badges for major contributors

## ✨ Thank You!

Thank you for contributing to VideoDL! Your help makes this project better for everyone. 🚀

---

**Happy contributing! We're excited to see what you build.** 💪
