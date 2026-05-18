export function slugify(text) {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
    .replace(/\-\-+/g, '-')         // Replace multiple - with single -
    .replace(/^-+/, '')             // Trim - from start
    .replace(/-+$/, '');            // Trim - from end
}

export function cleanFileName(fileName) {
  if (!fileName) return '';
  
  // Remove file extension
  let baseName = fileName.replace(/\.[^/.]+$/, "");
  
  // Replace underscores, dashes, dots, and plus signs with spaces
  baseName = baseName.replace(/[_\-\.\+]/g, ' ');
  
  // Trim extra spaces
  baseName = baseName.replace(/\s+/g, ' ').trim();
  
  // Convert to Title Case
  return baseName
    .split(' ')
    .map(word => {
      if (word.length === 0) return '';
      // Capitalize first character and lowercase the rest
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}
