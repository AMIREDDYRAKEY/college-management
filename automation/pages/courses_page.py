"""Course Management page object."""

from selenium.webdriver.common.by import By

from pages.base_page import BasePage


class CoursesPage(BasePage):
    ADD_BUTTON = (By.ID, "course-add-btn")
    SEARCH = (By.ID, "course-search")
    FORM = (By.ID, "course-form")
    COURSE_ID = (By.ID, "course-id")
    COURSE_NAME = (By.ID, "course-name")
    DEPARTMENT = (By.ID, "course-department")
    DURATION = (By.ID, "course-duration")
    CREDITS = (By.ID, "course-credits")
    SAVE = (By.ID, "course-save-btn")
    TABLE = (By.CSS_SELECTOR, "[data-testid='courses-page']")

    def open_courses(self) -> None:
        self.open("/courses")
        self.visible(self.TABLE)

    def create_course(self, values: dict[str, str]) -> None:
        self.click(self.ADD_BUTTON)
        self.visible(self.FORM)
        self.fill(self.COURSE_ID, values["course_id"])
        self.fill(self.COURSE_NAME, values["course_name"])
        self.select_by_value(self.DEPARTMENT, values["department"])
        self.fill(self.DURATION, values["duration"])
        self.fill(self.CREDITS, values["credits"])
        self.click(self.SAVE)

    def search(self, text: str) -> None:
        self.fill(self.SEARCH, text)

    def row_for(self, course_id: str):
        return (By.XPATH, f"//tr[.//*[normalize-space()='{course_id}']]")

    def delete_course(self, course_id: str) -> None:
        row = self.visible(self.row_for(course_id))
        row.find_element(By.CSS_SELECTOR, "button[aria-label='Delete Course']").click()
        self.click((By.ID, "confirm-delete-btn"))

    def edit_course_name(self, course_id: str, course_name: str) -> None:
        row = self.visible(self.row_for(course_id))
        row.find_element(By.CSS_SELECTOR, "button[aria-label='Edit Course']").click()
        self.visible(self.FORM)
        self.fill(self.COURSE_NAME, course_name)
        self.click(self.SAVE)
