# Photo Padding Tool

Thing for adding nicely styled padding to images.


## Features

Planned capabilities include:

- Add padding around an image without cropping it
- Choose the padding color
- Process one image or a batch of images
- Preserve image quality and metadata where possible
- Drag & drop interface for ease of use
- Include EXIF metadata at the border of the image and/or custom text
- Export to common image formats

Planned usage:

- Totally frontend based, no backend required. Everything runs in the browser.
- Hosted on GitHub Pages for easy access and sharing.


Original idea:
> Program where a user can batch process photos by standarizing the proportions from custom crops, by filling the empty space with a color and perhaps adding text with pictures metadata like camera model, lens and photo settings + author?

> For example:
> A picture is in an irregular crop in .jpeg format.
> The user sets the image to be let's say 4:5. The program fills the space with white.
> User is abloe to download the file in .jpeg format and chosen additional text on the frame they picked.

## UI Idea

- Drag & drop area for images
- Carousel or grid view of images to be processed, on top
- Controls for setting padding color, size, and text options, on the right
- Main display area for previewing the processed image, on the centre
- Four previous padding colors are saved in local storage and displayed as color swatches next to the color picker
- Option to add a "drop shadow" effect to the padding, with adjustable opacity and blur radius