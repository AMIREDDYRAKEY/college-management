"""Student Management page object."""

from selenium.webdriver.common.by import By

from pages.base_page import BasePage


class StudentsPage(BasePage):
    ADD_BUTTON = (By.ID, "student-add-btn")
    SEARCH = (By.ID, "student-search")
    FORM = (By.ID, "student-form")
    STUDENT_ID = (By.ID, "student-id")
    FULL_NAME = (By.ID, "student-full-name")
    EMAIL = (By.ID, "student-email")
    MOBILE = (By.ID, "student-mobile")
    DEPARTMENT = (By.ID, "student-department")
    COURSE = (By.ID, "student-course")
    YEAR = (By.ID, "student-year")
    GENDER = (By.ID, "student-gender")
    DOB = (By.ID, "student-dob")
    SAVE = (By.ID, "student-save-btn")
    TABLE = (By.CSS_SELECTOR, "[data-testid='students-page']")

    def open_students(self) -> None:
        self.open("/students")
        self.visible(self.TABLE)

    def open_add_form(self) -> None:
        self.click(self.ADD_BUTTON)
        self.visible(self.FORM)

    def create_student(self, values: dict[str, str]) -> None:
        self.open_add_form()
        self.fill(self.STUDENT_ID, values["student_id"])
        self.fill(self.FULL_NAME, values["full_name"])
        self.fill(self.EMAIL, values["email"])
        self.fill(self.MOBILE, values["mobile"])
        self.select_by_value(self.DEPARTMENT, values["department"])
        self.select_by_value(self.COURSE, values["course"])
        self.select_by_value(self.YEAR, values["year"])
        self.select_by_value(self.GENDER, values["gender"])
        self.fill(self.DOB, values["dob"])
        self.click(self.SAVE)

    def search(self, text: str) -> None:
        self.fill(self.SEARCH, text)

    def row_for(self, student_id: str):
        return (By.XPATH, f"//tr[.//*[normalize-space()='{student_id}']]")

    def delete_student(self, student_id: str) -> None:
        row = self.visible(self.row_for(student_id))
        row.find_element(By.CSS_SELECTOR, "button[aria-label='Delete Student']").click()
        self.click((By.ID, "confirm-delete-btn"))

    def edit_student_mobile(self, student_id: str, mobile: str) -> None:
        row = self.visible(self.row_for(student_id))
        row.find_element(By.CSS_SELECTOR, "button[aria-label='Edit Student']").click()
        self.visible(self.FORM)
        self.fill(self.MOBILE, mobile)
        self.click(self.SAVE)
