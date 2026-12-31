Feature: Blog renders
  Visitors can find and read every published post.
  Posts are discovered from src/content/blog, so new posts are covered automatically.

  Scenario: The blog list shows every post
    When I browse every page of the blog list
    Then every published post is listed

  Scenario: The homepage shows every post
    When I open the homepage
    And I page through the posts on the homepage
    Then every published post is listed

  Scenario: Every post renders
    When I open every published post
    Then each post shows a title, a body, and the comments section
    And each post's images load
    And no script errors occurred

  Scenario: A visitor can move between the homepage and a post
    When I open the homepage
    And I open the first post listed
    Then I am on a post page
    When I go back to the blog list
    Then I am on the blog list

  Scenario: A visitor can reach the AI Security series from the navigation bar
    When I open the homepage
    And I open the AI Security series from the navigation bar
    Then the series lists every post that belongs to it
    And no script errors occurred
