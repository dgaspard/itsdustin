Feature: Homepage renders
  Visitors can see every section of the homepage.
  These checks cover structure only, so editing the wording never breaks them.

  Scenario Outline: Every homepage section is visible on <device>
    Given I am visiting on a <device>
    When I open the homepage
    Then the page loads successfully
    And the following sections are visible with content:
      | hero        |
      | about       |
      | ai-security |
      | blog        |
      | talks       |
      | hackathons  |
      | projects    |
      | work        |
      | skills      |
      | education   |
      | contact     |
    And the navigation bar is visible
    And the page fits the screen width
    And no script errors occurred

    Examples:
      | device  |
      | desktop |
      | phone   |
