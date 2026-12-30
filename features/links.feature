Feature: Links work
  Every link a visitor can follow leads somewhere.

  Scenario: Internal links and images resolve
    When I collect the links and images from every page
    Then every link has a valid address
    And every internal link and image loads

  Scenario: An unknown page shows the not-found page
    When I open a page that does not exist
    Then I see the not-found page with a way home

  @external
  Scenario: External links resolve
    When I collect the links and images from every page
    Then no external link is broken
