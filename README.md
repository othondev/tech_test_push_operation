# Introduction

Please spend a recommended maximum of 2 hours on this code test (for your own sanity), and submit a zip file with the following via email:
PushCodeTest.zip:
- code file(s) (a file or folder containing the actual code with whatever language you are most comfortable using)
- A `labour_hours.json` file (a JSON formatted array of the results in the structure outlined above for all employees)
- A README.md file with instructions on how to run the code and explanation of your thought process in as much detail as you think is relevant

You are free to use whatever language you are comfortable with to complete this task ie: Javascript, PHP, Python, Ruby.

Of course you can take your time in attempting this, but we'd be happy to receive your response over the next day or so. Don't hesitate to ask us any questions you might have, and good luck.

## What's Included

1. Assets - Logo SVG provided
2. Mockups - PNGs included, or open the Figma link below to access the mockups directly. Links to specific artboards are provided in the directions
3. Data - JSON file containing the various employees' clock information

## 1. Back End

### Directions

Accompanying this document is a JSON file (`data/apertureLabsClocks.json`) containing the various employees of entirely real and not at all fictional company Aperture Laboratories, each with multiple clock-in and clock-out times representing shifts. There are 4 different time periods throughout the work day that these hours can be attributed to:

1. Morning (5:00 AM - 12:00 PM)
2. Afternoon (12:00 PM - 6:00 PM)
3. Evening (6:00 PM - 11:00 PM)
4. Late Night (11:00 PM - 5:00 AM)

Your Task: Find out how many hours should be attributed to these 4 time periods across the entire duration of each shift and return the result in a valid JSON format.
Example output for a single date given employee **Cave Johnson**:

```json
[
  {
    "employee_id": 1,
    "first_name": "Cave",
    "last_name": "Johnson",
    "labour": [
      {
        "date": "2016-01-01",
        "total": 9.2,
        "labour_by_time_period": {
          "period1": 2.2,
          "period2": 5,
          "period3": 1,
          "period4": 1
        }
      }
    ]
  }
]
```

## 2. Front End

### Directions

1. Create static markup and style for a basic app layout to showcase the `labour_hours.json` file from **Step 1** based on the mockup provided using React. We aren’t evaluating your framework knowledge but we are looking to understand your grasp of fundamentals. Also included in the package is a version of the layout on a small tablet-sized screen, make sure you make it work at both resolutions! Try to match the mockup as closely as possible. The app should contain a content area that displays employee cards showing the total hours worked.

    * Desktop mockup: https://www.figma.com/file/7a6CDZORkVisWqnsXTzrl4/Push-Front-End-Hiring-Exercise?node-id=4%3A279
    * Tablet mockup: https://www.figma.com/file/7a6CDZORkVisWqnsXTzrl4/Push-Front-End-Hiring-Exercise?node-id=4%3A1098

2. Use the JSON file `labour_hours.json` to pull in “real” data. The number of cards should match the number of employee objects in the JSON, and the total hours worked across all dates for each employee should be displayed for each employee.

3. Make it interactive! When a user types a name into the “Filter employees” input the view should update to display only employees who’s criteria match the search value. Make sure to handle the empty state when there aren’t any matching results!

    * Filter employee example: https://www.figma.com/file/7a6CDZORkVisWqnsXTzrl4/Push-Front-End-Hiring-Exercise?node-id=8%3A283
    * Filter employee empty search results example: https://www.figma.com/file/7a6CDZORkVisWqnsXTzrl4/Push-Front-End-Hiring-Exercise?node-id=8%3A313
