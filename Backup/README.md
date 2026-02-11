# Recipe Flip Cards

A beautiful, interactive recipe card application that lets you browse through your recipe collection with a smooth flip animation interface.

## Overview

Recipe Flip Cards is a vanilla HTML5, CSS3, and JavaScript web application designed for viewing and managing recipes. The app features:

- **Flip Card Navigation**: Smooth 3D flip animations as you navigate between recipe cards
- **Interactive Modals**: Click any recipe card to view complete recipe details including ingredients, directions, tips, and nutritional information
- **Course Filtering**: Filter recipes by course/category (Burgers, Desserts, Main, Salads, Soups/Stews, Sandwiches, etc.)
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices with a hamburger menu for smaller screens
- **Time Formatting**: Automatically converts cooking times to human-readable hours and minutes format
- **Dark Theme**: Beautiful dark gradient UI with accent colors
- **Recipe Count Display**: Shows how many recipes are currently loaded/filtered

## Features

### Card Display

- **Recipe Image**: High-quality recipe image at the top of each card
- **Recipe Name**: Centered recipe title
- **Cooking Times**: Displays Prep, Cook, Additional, and Total times (automatically formatted to hours and minutes when needed)
- **Card Numbering**: Sequential card numbers starting from 1
- **Responsive Layout**: Images scale properly and don't distort

### Navigation

- **Corner Buttons**: Previous (◀) and Next (▶) buttons in the corners of each card
- **Overlay Buttons**: Additional navigation buttons at the bottom of the card container
- **Keyboard Support**:
  - Arrow Right: Next recipe
  - Arrow Left: Previous recipe
  - Space/Enter: Advance to next recipe
  - Escape: Close modal

### Modal Details

When you click on a recipe card, a detailed modal popup opens showing:

- **Header Section**: Recipe image, title, description, and tags
- **Left Column**:
  - Ingredients list
  - Tips and tricks
- **Right Column**:
  - Directions (step-by-step)
  - Nutritional information (Calories, Protein, Carbs, Fat)
  - Cooking times (Prep, Cook, Additional, Total)
- **Footer**: Additional notes about the recipe

### Filtering

- **Course Filter**: Select from dropdown menu to view recipes by category
- **Hamburger Menu**: On screens smaller than 800px, the course filter converts to a hamburger menu with expandable options
- **Recipe Count**: Shows how many recipes match the current filter

### Recipe Management

- **Load Recipes**: Click to load a `my-recipes.json` file from your computer
- **Delete All Recipes**: Clears all loaded recipes from memory and the display
- **Automatic Loading**: App automatically attempts to load recipes from:
  1. `my-recipes.json` in the root directory
  2. `Backup/my-recipes.json` as a fallback
  3. Manual file selection if neither is found

## Getting Started

### Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- JavaScript enabled
- JSON file containing recipes (see Data Format section)

### Installation

1. Download or clone this repository
2. Place your `my-recipes.json` file in the root directory (or in a `Backup/` subfolder)
3. Open `index.html` in a web browser
4. Recipes will load automatically, or click "Load recipes" to select a file manually

### File Structure

```
Recipe Flip Cards/
├── index.html          # Main HTML structure
├── style.css           # All styling and animations
├── script.js           # All JavaScript functionality
├── my-recipes.json     # Your recipes data (optional)
├── Backup/
│   └── my-recipes.json # Backup recipes location
└── README.md           # This file
```

## Data Format

The `my-recipes.json` file should be an array of recipe objects with the following structure:

```json
[
  {
    "name": "Grilled Cheese Sandwich",
    "description": "A classic crispy grilled cheese with melted cheese",
    "course": "Sandwiches/Subs/Wraps",
    "image": "data:image/jpeg;base64,.....",
    "prepTime": 5,
    "cookTime": 10,
    "additionalTime": 0,
    "servings": 1,
    "ingredients": [
      "2 slices bread",
      "2 slices cheddar cheese",
      "2 tbsp butter"
    ],
    "directions": [
      "Butter one side of each bread slice",
      "Heat skillet over medium heat",
      "Place bread butter-side down, add cheese, top with other slice",
      "Cook until golden (3-4 minutes), flip and repeat"
    ],
    "tipsAndTricks": [
      "Use higher quality cheese for better flavor",
      "Cook on medium heat to avoid burning"
    ],
    "tags": ["quick", "lunch", "classic", "comfort food"],
    "calories": 450,
    "protein": 15,
    "carbs": 35,
    "fat": 28,
    "notes": "Best served hot with tomato soup"
  }
]
```

### Field Descriptions

| Field            | Type   | Required | Description                                                  |
| ---------------- | ------ | -------- | ------------------------------------------------------------ |
| `name`           | String | Yes      | Recipe title                                                 |
| `description`    | String | No       | Short description of the recipe                              |
| `course`         | String | Yes      | Category (used for filtering)                                |
| `image`          | String | No       | Base64 encoded image or image URL                            |
| `prepTime`       | Number | No       | Prep time in minutes (defaults to 0)                         |
| `cookTime`       | Number | No       | Cook time in minutes (defaults to 0)                         |
| `additionalTime` | Number | No       | Additional time (baking, resting) in minutes (defaults to 0) |
| `servings`       | Number | No       | Number of servings                                           |
| `ingredients`    | Array  | No       | List of ingredients                                          |
| `directions`     | Array  | No       | Step-by-step cooking instructions                            |
| `tipsAndTricks`  | Array  | No       | Cooking tips and variations                                  |
| `tags`           | Array  | No       | Recipe tags for categorization                               |
| `calories`       | Number | No       | Calories per serving                                         |
| `protein`        | Number | No       | Protein in grams                                             |
| `carbs`          | Number | No       | Carbohydrates in grams                                       |
| `fat`            | Number | No       | Fat in grams                                                 |
| `notes`          | String | No       | Additional notes about the recipe                            |

## Time Formatting

Cooking times are automatically converted to a readable format:

- **0-59 minutes**: Displayed as "45m"
- **60+ minutes**: Displayed as hours and minutes
  - 90 minutes = "1h 30m"
  - 120 minutes = "2h"
  - 60 minutes = "1h"

Missing time values default to "0m" to clearly show all cooking phases.

## Color Scheme

The application uses a cohesive dark theme with CSS custom properties defined in `:root`:

### Primary Colors

- **Dark Blue**: `#1a2a6c` - Main background
- **Dark Slate**: `#2c3e50` - Secondary background
- **Bright Blue**: `#2989d8` - Button accents
- **Magenta**: `#c4309e` - Delete button accent

### Opacity Values

All opacity values are customizable via CSS variables for easy theme modifications:

- High opacity (0.95) for primary text
- Medium opacity (0.8) for secondary text
- Low opacity (0.1) for subtle borders

## CSS Custom Properties

All colors are managed through CSS custom properties for easy customization:

```css
:root {
  --color-dark-blue: #1a2a6c;
  --color-dark-slate: #2c3e50;
  --color-blue-light: #2989d8;
  /* ... more variables ... */
}
```

Change these values to customize the entire app's appearance.

## JavaScript Functions

### Core Functions

| Function                    | Purpose                                      |
| --------------------------- | -------------------------------------------- |
| `createCard(recipe, index)` | Creates a DOM card element from recipe data  |
| `renderCards(list)`         | Clears existing cards and renders a new list |
| `goNext()`                  | Flip to the next card with animation         |
| `goPrev()`                  | Flip to the previous card with animation     |
| `openModal(recipe)`         | Open detailed recipe modal                   |
| `closeModal()`              | Close the recipe modal                       |
| `formatTime(minutes)`       | Convert minutes to "Xh Ym" or "Xm" format    |
| `populateCourseFilter()`    | Dynamically populate course dropdown         |
| `updateRecipeCount()`       | Update the recipe count display              |

## Browser Compatibility

- **Chrome**: ✅ Full support
- **Firefox**: ✅ Full support
- **Safari**: ✅ Full support
- **Edge**: ✅ Full support
- **IE 11**: ❌ Not supported (uses CSS Grid, custom properties, Fetch API)

## Responsive Breakpoints

- **Desktop (800px+)**: Course filter dropdown displayed
- **Tablet/Mobile (<800px)**: Course filter converts to hamburger menu

Card dimensions:

- Default: 300px × 500px
- Extra small screens (<350px): 280px × 470px

## Accessibility Features

- **Semantic HTML**: Uses article, section, header, footer elements
- **ARIA Labels**: All interactive elements have descriptive labels
- **Keyboard Navigation**: Full keyboard support for navigation and modal
- **Focus Management**: Proper focus states on interactive elements
- **Screen Reader Support**: Semantic structure supports screen readers

## Local Storage Considerations

The application currently does **not** use local storage. Recipes must be:

1. Loaded from the filesystem via the "Load recipes" button
2. Automatically loaded from `my-recipes.json` or `Backup/my-recipes.json` if present

If you want to persist recipes between sessions, consider using the browser's localStorage API.

## Performance

- **Vanilla JavaScript**: No frameworks for minimal overhead
- **Lazy Rendering**: Only visible cards are fully rendered
- **CSS Animations**: Uses GPU-accelerated transforms for smooth 60fps animations
- **Efficient DOM Updates**: Minimal DOM manipulation on navigation

## Troubleshooting

### Recipes won't load

- Ensure `my-recipes.json` is in the same directory as `index.html`
- Check the browser console (F12) for error messages
- Try using "Load recipes" button to manually select your file
- Verify JSON file is valid (use jsonlint.com)

### Cards not displaying properly

- Clear browser cache (Ctrl+Shift+Delete)
- Check that CSS file is loading properly
- Ensure images in JSON are valid base64 or URLs

### Modal not opening

- Ensure you're clicking on the card itself, not the corner buttons
- Try pressing Escape and clicking again
- Check browser console for JavaScript errors

### Animations are choppy

- Ensure hardware acceleration is enabled in browser settings
- Close other resource-intensive applications
- Try a different browser

## Development

### Adding New Features

The code is organized for easy modification:

1. **HTML Structure**: Edit `index.html` to add new UI elements
2. **Styling**: Modify `style.css` (uses CSS custom properties for easy theme changes)
3. **Functionality**: Edit `script.js` to add new features

### Code Style

- Vanilla JavaScript (no frameworks or libraries)
- CSS Grid and Flexbox for layout
- CSS custom properties for theming
- Clear function names for readability
- Comments for complex logic

## License

This project is provided as-is for personal use.

## Support

For issues or questions, review the code comments and check the browser console for error messages.

---

**Last Updated**: February 2026  
**Version**: 1.0
