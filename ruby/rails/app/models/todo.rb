class Todo < ApplicationRecord
  validates :title, presence: true

  before_validation { self.title = title&.strip }
end
